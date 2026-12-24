import crypto from "crypto";

export interface DriveSyncResult {
  synced: boolean;
  folderUrl?: string;
  fileId?: string;
  webViewLink?: string;
  reason?: string;
}

export function isGoogleDriveConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_DRIVE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_DRIVE_PRIVATE_KEY &&
      process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID
  );
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

async function getGoogleAccessToken(): Promise<string> {
  const email = process.env.GOOGLE_DRIVE_SERVICE_ACCOUNT_EMAIL!;
  const privateKey = process.env.GOOGLE_DRIVE_PRIVATE_KEY!.replace(/\\n/g, "\n");
  const now = Math.floor(Date.now() / 1000);

  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = base64UrlEncode(
    JSON.stringify({
      iss: email,
      scope: "https://www.googleapis.com/auth/drive.file",
      aud: "https://oauth2.googleapis.com/token",
      exp: now + 3600,
      iat: now,
    })
  );

  const signer = crypto.createSign("RSA-SHA256");
  signer.update(`${header}.${claim}`);
  const signature = base64UrlEncode(signer.sign(privateKey));
  const jwt = `${header}.${claim}.${signature}`;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });

  if (!tokenRes.ok) {
    throw new Error(`Google OAuth failed (${tokenRes.status})`);
  }

  const json = (await tokenRes.json()) as { access_token: string };
  return json.access_token;
}

async function ensureAppFolder(
  token: string,
  appRef: string,
  rootFolderId: string
): Promise<{ folderId: string; folderUrl: string }> {
  const q = encodeURIComponent(
    `name='${appRef.replace(/'/g, "\\'")}' and '${rootFolderId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`
  );
  const searchRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,webViewLink)&supportsAllDrives=true&includeItemsFromAllDrives=true`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const searchJson = (await searchRes.json()) as {
    files?: Array<{ id: string; webViewLink?: string }>;
  };

  if (searchJson.files && searchJson.files[0]) {
    const f = searchJson.files[0];
    return {
      folderId: f.id,
      folderUrl: f.webViewLink || `https://drive.google.com/drive/folders/${f.id}`,
    };
  }

  const createRes = await fetch(
    "https://www.googleapis.com/drive/v3/files?fields=id,webViewLink&supportsAllDrives=true",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: appRef,
        mimeType: "application/vnd.google-apps.folder",
        parents: [rootFolderId],
      }),
    }
  );
  const created = (await createRes.json()) as { id: string; webViewLink?: string };
  return {
    folderId: created.id,
    folderUrl:
      created.webViewLink || `https://drive.google.com/drive/folders/${created.id}`,
  };
}

export async function syncDocumentToGoogleDrive(params: {
  appRef: string;
  fileName: string;
  mimeType: string;
  buffer: Buffer;
}): Promise<DriveSyncResult> {
  if (!isGoogleDriveConfigured()) {
    return {
      synced: false,
      reason: "Google Drive workspace credentials not configured yet.",
    };
  }

  try {
    const token = await getGoogleAccessToken();
    const { folderId, folderUrl } = await ensureAppFolder(
      token,
      params.appRef,
      process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID!
    );

    const boundary = `geask_${Date.now()}`;
    const metadataPart = JSON.stringify({
      name: params.fileName,
      parents: [folderId],
    });

    const preamble = Buffer.from(
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadataPart}\r\n--${boundary}\r\nContent-Type: ${params.mimeType || "application/octet-stream"}\r\n\r\n`
    );
    const epilogue = Buffer.from(`\r\n--${boundary}--`);
    const body = Buffer.concat([preamble, params.buffer, epilogue]);

    const uploadRes = await fetch(
      "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink&supportsAllDrives=true",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": `multipart/related; boundary=${boundary}`,
        },
        body,
      }
    );

    if (!uploadRes.ok) {
      return {
        synced: false,
        folderUrl,
        reason: `Drive upload failed (${uploadRes.status})`,
      };
    }

    const uploaded = (await uploadRes.json()) as {
      id: string;
      webViewLink?: string;
    };

    return {
      synced: true,
      folderUrl,
      fileId: uploaded.id,
      webViewLink: uploaded.webViewLink || folderUrl,
    };
  } catch (err) {
    return {
      synced: false,
      reason: err instanceof Error ? err.message : "Google Drive sync error",
    };
  }
}
