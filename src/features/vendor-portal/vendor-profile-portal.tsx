"use client";

import React, { useState } from "react";
import { Camera, CheckCircle2, Clock, UploadCloud } from "lucide-react";
import { useVendorPortal } from "@/features/vendor-portal/vendor-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function VendorProfilePortal() {
  const { profile, updateProfile } = useVendorPortal();

  // Personal Info Form
  const [fullName, setFullName] = useState(profile.fullName);
  const [email, setEmail] = useState(profile.email);
  const [personalNotice, setPersonalNotice] = useState<string | null>(null);

  // Change Password Form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordNotice, setPasswordNotice] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Vendor Organization Profile Form
  const [vendorName, setVendorName] = useState(profile.vendorName);
  const [contactPerson, setContactPerson] = useState(profile.contactPerson);
  const [contactNumber1, setContactNumber1] = useState(profile.contactNumber1);
  const [contactNumber2, setContactNumber2] = useState(profile.contactNumber2);
  const [vendorEmail, setVendorEmail] = useState(profile.vendorEmail);
  const [website, setWebsite] = useState(profile.website);
  const [address, setAddress] = useState(profile.address);
  const [city, setCity] = useState(profile.city);
  const [stateProvince, setStateProvince] = useState(profile.stateProvince);
  const [country, setCountry] = useState(profile.country);
  const [logoFileName, setLogoFileName] = useState<string | undefined>(
    profile.logoFileName
  );
  const [vendorNotice, setVendorNotice] = useState<string | null>(null);

  function handleSavePersonal(e: React.FormEvent) {
    e.preventDefault();
    const parts = fullName.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : fullName.slice(0, 2).toUpperCase();
    updateProfile({
      fullName: fullName.trim(),
      email: email.trim(),
      avatarInitials: initials || "BR",
    });
    setPersonalNotice("Personal information saved.");
  }

  function handleUpdatePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    setPasswordNotice(null);
    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordNotice("Password updated successfully.");
  }

  function handleSaveVendorProfile(e: React.FormEvent) {
    e.preventDefault();
    updateProfile({
      vendorName: vendorName.trim(),
      contactPerson: contactPerson.trim(),
      contactNumber1: contactNumber1.trim(),
      contactNumber2: contactNumber2.trim(),
      vendorEmail: vendorEmail.trim(),
      website: website.trim(),
      address: address.trim(),
      city: city.trim(),
      stateProvince: stateProvince.trim(),
      country: country.trim(),
      logoFileName,
    });
    setVendorNotice("Vendor profile updated.");
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
      {/* Left Identity Summary Card */}
      <aside className="rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)] lg:col-span-3 space-y-5">
        <div className="flex flex-col items-center text-center">
          <div className="relative flex size-20 items-center justify-center rounded-full bg-[#1A73E8] text-xl font-bold text-white">
            {profile.avatarInitials}
            <span className="absolute right-0 bottom-0 flex size-6 items-center justify-center rounded-full border-2 border-white bg-[#1557B0]">
              <Camera className="size-3 text-white" />
            </span>
          </div>

          <label className="mt-3 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]">
            Upload Photo
            <input type="file" accept="image/*" className="sr-only" />
          </label>

          <h2 className="mt-3 text-base font-semibold text-[#0F172A]">
            {profile.fullName}
          </h2>
          <p className="text-xs text-[#475569]">{profile.email}</p>
          <span className="mt-2 rounded-full bg-[#DCFCE7] px-3 py-0.5 text-xs font-medium text-[#166534]">
            {profile.roleLabel}
          </span>
        </div>

        <div className="border-t border-[#E2E8F0] pt-4 space-y-2 text-xs text-[#475569]">
          <p className="flex items-center gap-2">
            <Clock className="size-3.5 text-[#64748B]" />
            Timezone: <span className="font-medium text-[#0F172A]">{profile.timezone}</span>
          </p>
          <p className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-[#16A34A]" />
            Account Active
          </p>
        </div>
      </aside>

      {/* Right Stacked Profile Forms */}
      <div className="lg:col-span-9 space-y-5">
        {/* 1. Personal Information */}
        <form
          onSubmit={handleSavePersonal}
          className="rounded-2xl border border-[#CBD5E1] bg-white p-6 space-y-4 shadow-[0_2px_6px_rgba(15,23,42,0.05)]"
        >
          <h3 className="text-base font-semibold text-[#0F172A]">
            Personal Information
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Full Name
              </label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-10 rounded-lg border-[#94A3B8] bg-[#F8FAFC] text-sm"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Email Address
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 rounded-lg border-[#94A3B8] bg-[#F8FAFC] text-sm"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Role
              </label>
              <Input
                value={profile.roleLabel}
                readOnly
                className="h-10 rounded-lg border-[#E5E7EB] bg-[#E5E7EB]/70 text-sm text-[#374151]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="submit"
              className="h-10 rounded-xl bg-[#1A73E8] px-5 text-sm font-semibold text-white hover:bg-[#1557B0] cursor-pointer"
            >
              Save Changes
            </Button>
            {personalNotice && (
              <span className="inline-flex items-center gap-1 text-sm font-medium text-[#16A34A]">
                <CheckCircle2 className="size-4" />
                {personalNotice}
              </span>
            )}
          </div>
        </form>

        {/* 2. Change Password */}
        <form
          onSubmit={handleUpdatePassword}
          className="rounded-2xl border border-[#CBD5E1] bg-white p-6 space-y-4 shadow-[0_2px_6px_rgba(15,23,42,0.05)]"
        >
          <h3 className="text-base font-semibold text-[#0F172A]">
            Change Password
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Current Password
              </label>
              <Input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="h-10 rounded-lg border-[#94A3B8] bg-[#F8FAFC] text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                New Password
              </label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 8 characters"
                className="h-10 rounded-lg border-[#94A3B8] bg-[#F8FAFC] text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Confirm Password
              </label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className="h-10 rounded-lg border-[#94A3B8] bg-[#F8FAFC] text-sm"
              />
            </div>
          </div>

          {passwordError && (
            <p className="text-xs font-medium text-[#DC2626]">{passwordError}</p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="submit"
              className="h-10 rounded-xl bg-[#1A73E8] px-5 text-sm font-semibold text-white hover:bg-[#1557B0] cursor-pointer"
            >
              Update Password
            </Button>
            {passwordNotice && (
              <span className="inline-flex items-center gap-1 text-sm font-medium text-[#16A34A]">
                <CheckCircle2 className="size-4" />
                {passwordNotice}
              </span>
            )}
          </div>
        </form>

        {/* 3. Partner Profile */}
        <form
          onSubmit={handleSaveVendorProfile}
          className="rounded-2xl border border-[#CBD5E1] bg-white p-6 space-y-4 shadow-[0_2px_6px_rgba(15,23,42,0.05)]"
        >
          <h3 className="text-base font-semibold text-[#0F172A]">
            Partner Organization Details
          </h3>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#1E293B]">
              Organization Logo
            </label>
            <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#CBD5E1] bg-[#F9FAFB] px-4 py-6 text-center cursor-pointer hover:bg-[#F3F4F6]">
              <UploadCloud className="size-6 text-[#64748B]" />
              <p className="mt-1.5 text-sm text-[#475569]">
                {logoFileName
                  ? `Selected: ${logoFileName}`
                  : "Click to upload logo (JPG, PNG, max 2MB)"}
              </p>
              <input
                type="file"
                accept=".jpg,.jpeg,.png"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setLogoFileName(f.name);
                }}
                className="sr-only"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Organization Name *
              </label>
              <Input
                value={vendorName}
                onChange={(e) => setVendorName(e.target.value)}
                className="h-10 rounded-lg border-[#94A3B8] bg-[#F8FAFC] text-sm"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Contact Person *
              </label>
              <Input
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                className="h-10 rounded-lg border-[#94A3B8] bg-[#F8FAFC] text-sm"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Phone Number 1 *
              </label>
              <Input
                value={contactNumber1}
                onChange={(e) => setContactNumber1(e.target.value)}
                className="h-10 rounded-lg border-[#94A3B8] bg-[#F8FAFC] text-sm"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Phone Number 2
              </label>
              <Input
                value={contactNumber2}
                onChange={(e) => setContactNumber2(e.target.value)}
                className="h-10 rounded-lg border-[#94A3B8] bg-[#F8FAFC] text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Email Address *
              </label>
              <Input
                type="email"
                value={vendorEmail}
                onChange={(e) => setVendorEmail(e.target.value)}
                className="h-10 rounded-lg border-[#94A3B8] bg-[#F8FAFC] text-sm"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Website
              </label>
              <Input
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="h-10 rounded-lg border-[#94A3B8] bg-[#F8FAFC] text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#1E293B]">
              Address
            </label>
            <Textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street, Building..."
              className="min-h-16 rounded-lg border-[#94A3B8] bg-[#F8FAFC] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                City *
              </label>
              <Input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-10 rounded-lg border-[#94A3B8] bg-[#F8FAFC] text-sm"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                State / Province
              </label>
              <Input
                value={stateProvince}
                onChange={(e) => setStateProvince(e.target.value)}
                className="h-10 rounded-lg border-[#94A3B8] bg-[#F8FAFC] text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Country *
              </label>
              <Input
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="h-10 rounded-lg border-[#94A3B8] bg-[#F8FAFC] text-sm"
                required
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              type="submit"
              className="h-10 rounded-xl bg-[#1A73E8] px-5 text-sm font-semibold text-white hover:bg-[#1557B0] cursor-pointer"
            >
              Save Profile
            </Button>
            {vendorNotice && (
              <span className="inline-flex items-center gap-1 text-sm font-medium text-[#16A34A]">
                <CheckCircle2 className="size-4" />
                {vendorNotice}
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
