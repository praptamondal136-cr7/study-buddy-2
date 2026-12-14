import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  UserRound,
  Camera,
  Save,
  LoaderCircle,
  Mail,
  RotateCcw,
  X,
  ShieldCheck,
  GraduationCap,
  CheckCircle2,
  Image as ImageIcon,
  Upload,
} from "lucide-react";
import { useAuth } from "../../app/auth/AuthContext";
import { useLanguage } from "../../app/language/LanguageContext";
import { supabase } from "../../lib/supabaseClient";
import "./ProfilePage.css";

type Profile = {
  display_name: string;
  class_level: string;
  bio: string;
  avatar_url: string;
};

const emptyProfile: Profile = {
  display_name: "",
  class_level: "",
  bio: "",
  avatar_url: "",
};

const classOptions = [
  { value: "Class 6", en: "Class 6", bn: "ষষ্ঠ শ্রেণি" },
  { value: "Class 7", en: "Class 7", bn: "সপ্তম শ্রেণি" },
  { value: "Class 8", en: "Class 8", bn: "অষ্টম শ্রেণি" },
  { value: "Class 9", en: "Class 9", bn: "নবম শ্রেণি" },
  { value: "Class 10", en: "Class 10", bn: "দশম শ্রেণি" },
  { value: "Class 11", en: "Class 11", bn: "একাদশ শ্রেণি" },
  { value: "Class 12", en: "Class 12", bn: "দ্বাদশ শ্রেণি" },
  { value: "College", en: "College", bn: "কলেজ" },
  { value: "University", en: "University", bn: "বিশ্ববিদ্যালয়" },
  { value: "Other", en: "Other", bn: "অন্যান্য" },
];

const MAX_IMAGE_SIZE = 3 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export default function ProfilePage() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const bn = language === "bn";
  const fileInputRef = useRef<HTMLInputElement>(null);

  const text = {
    eyebrow: bn ? "তোমার ব্যক্তিগত জায়গা" : "YOUR PERSONAL SPACE",
    title: bn ? "আমার প্রোফাইল" : "My Profile",
    subtitle: bn
      ? "তোমার ব্যক্তিগত তথ্য এবং শিক্ষার্থী পরিচয় পরিচালনা করো।"
      : "Manage your personal information and student identity.",
    loading: bn ? "প্রোফাইল লোড হচ্ছে..." : "Loading your profile...",
    signInAgain: bn ? "আবার সাইন ইন করো।" : "Please sign in again.",
    profileNotFound: bn
      ? "তোমার প্রোফাইল পাওয়া যায়নি। আবার সাইন ইন করো।"
      : "Your profile could not be found. Please sign in again.",
    preview: bn ? "প্রোফাইল প্রিভিউ" : "PROFILE PREVIEW",
    live: bn ? "সক্রিয়" : "LIVE",
    yourName: bn ? "তোমার নাম" : "Your Name",
    student: bn ? "শিক্ষার্থী" : "Student",
    emptyBio: bn ? "তোমার পরিচিতি এখানে দেখা যাবে।" : "Your bio will appear here.",
    email: bn ? "ইমেইল ঠিকানা" : "Email address",
    noEmail: bn ? "ইমেইল পাওয়া যায়নি" : "No email available",
    privateProfile: bn ? "ব্যক্তিগত প্রোফাইল" : "Private profile",
    privacy: bn
      ? "তোমার ব্যক্তিগত তথ্য অন্যদের কাছে প্রকাশ করা হয় না।"
      : "Your personal information is not publicly visible.",
    personalProfile: bn ? "ব্যক্তিগত প্রোফাইল" : "PERSONAL PROFILE",
    accountDetails: bn ? "অ্যাকাউন্টের তথ্য" : "ACCOUNT DETAILS",
    editProfile: bn ? "প্রোফাইল সম্পাদনা" : "Edit your profile",
    editSubtitle: bn
      ? "তোমার প্রোফাইলে দেখানো তথ্য পরিবর্তন করো।"
      : "Update the information displayed on your profile.",
    personalInfo: bn ? "ব্যক্তিগত তথ্য" : "PERSONAL INFORMATION",
    displayName: bn ? "প্রদর্শিত নাম" : "Display name",
    enterName: bn ? "তোমার নাম লেখো" : "Enter your name",
    nameHint: bn
      ? "এই নামটি তোমার প্রোফাইলে দেখা যাবে।"
      : "Your name will appear on your profile.",
    yourClass: bn ? "তোমার শ্রেণি" : "Your class",
    selectClass: bn ? "তোমার শ্রেণি নির্বাচন করো" : "Select your class",
    aboutMe: bn ? "আমার সম্পর্কে" : "About me",
    bioPlaceholder: bn
      ? "নিজের সম্পর্কে কিছু লেখো..."
      : "Write a little about yourself...",
    picture: bn ? "প্রোফাইল ছবি" : "PROFILE PICTURE",
    profileImage: bn ? "প্রোফাইলের ছবি" : "Profile image",
    selectedImage: bn
      ? "তোমার নির্বাচিত প্রোফাইল ছবি প্রস্তুত।"
      : "Your selected profile picture is ready.",
    chooseImage: bn
      ? "তোমার ডিভাইস থেকে একটি ছবি নির্বাচন করো।"
      : "Choose an image from your device.",
    removePhoto: bn ? "প্রোফাইল ছবি সরাও" : "Remove profile picture",
    uploading: bn ? "ছবি আপলোড হচ্ছে..." : "Uploading image...",
    changePhoto: bn ? "ছবি পরিবর্তন" : "Change photo",
    uploadPhoto: bn ? "ছবি আপলোড" : "Upload photo",
    imageLimit: bn
      ? "JPG, PNG, WEBP অথবা GIF · সর্বোচ্চ ৩ MB"
      : "JPG, PNG, WEBP or GIF · Maximum 3 MB",
    unsaved: bn ? "অসংরক্ষিত পরিবর্তন" : "Unsaved changes",
    saved: bn ? "সব পরিবর্তন সংরক্ষিত" : "All changes saved",
    reset: bn ? "রিসেট" : "Reset",
    save: bn ? "পরিবর্তন সংরক্ষণ" : "Save changes",
    saving: bn ? "সংরক্ষণ হচ্ছে..." : "Saving...",
    invalidImage: bn
      ? "JPG, PNG, WEBP অথবা GIF ছবি নির্বাচন করো।"
      : "Please select a JPG, PNG, WEBP or GIF image.",
    imageTooLarge: bn
      ? "ছবির আকার ৩ MB বা তার কম হতে হবে।"
      : "Image size must be 3 MB or less.",
    uploadFailed: bn ? "ছবি আপলোড করা যায়নি: " : "Image upload failed: ",
    uploadError: bn
      ? "ছবি আপলোড করা সম্ভব হয়নি। আবার চেষ্টা করো।"
      : "Unable to upload image. Please try again.",
    imageUploaded: bn
      ? "ছবি আপলোড হয়েছে। প্রোফাইলে রাখতে পরিবর্তন সংরক্ষণ করো।"
      : "Image uploaded. Press Save changes to keep it on your profile.",
    resetSuccess: bn
      ? "তোমার অসংরক্ষিত পরিবর্তনগুলো বাতিল করা হয়েছে।"
      : "Your unsaved changes have been reset.",
    enterDisplayName: bn
      ? "তোমার প্রদর্শিত নাম লেখো।"
      : "Please enter your display name.",
    nameTooLong: bn
      ? "নাম ৮০ অক্ষরের বেশি হতে পারবে না।"
      : "Display name cannot exceed 80 characters.",
    bioTooLong: bn
      ? "পরিচিতি ৩০০ অক্ষরের বেশি হতে পারবে না।"
      : "Bio cannot exceed 300 characters.",
    invalidUrl: bn
      ? "একটি সঠিক ছবির URL দাও।"
      : "Please enter a valid image URL.",
    saveSuccess: bn
      ? "তোমার প্রোফাইল সফলভাবে সংরক্ষণ হয়েছে।"
      : "Your profile has been saved successfully.",
    saveError: bn
      ? "প্রোফাইল সংরক্ষণ করা যায়নি। আবার চেষ্টা করো।"
      : "Unable to save your profile. Please try again.",
  };

  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [savedProfile, setSavedProfile] = useState<Profile>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      if (!user) {
        if (active) {
          setError(text.signInAgain);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      setError("");

      const { data, error: fetchError } = await supabase
        .from("profiles")
        .select("display_name, class_level, bio, avatar_url")
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;

      if (fetchError) {
        setError(fetchError.message);
      } else if (data) {
        const loaded: Profile = {
          display_name: data.display_name ?? "",
          class_level: data.class_level ?? "",
          bio: data.bio ?? "",
          avatar_url: data.avatar_url ?? "",
        };
        setProfile(loaded);
        setSavedProfile(loaded);
      } else {
        setError(text.profileNotFound);
      }

      setLoading(false);
    }

    void loadProfile();

    return () => {
      active = false;
    };
  }, [user, language]);

  const initials =
    profile.display_name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U";

  const hasChanges =
    profile.display_name !== savedProfile.display_name ||
    profile.class_level !== savedProfile.class_level ||
    profile.bio !== savedProfile.bio ||
    profile.avatar_url !== savedProfile.avatar_url;

  function updateField(field: keyof Profile, value: string) {
    setProfile((current) => ({ ...current, [field]: value }));
    setError("");
    setSuccess("");

    if (field === "avatar_url") {
      setAvatarFailed(false);
    }
  }

  async function handleImageUpload(file?: File) {
    if (!file || !user || uploading) return;

    setError("");
    setSuccess("");

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError(text.invalidImage);
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError(text.imageTooLarge);
      return;
    }

    setUploading(true);

    try {
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const safeExtension = ["jpg", "jpeg", "png", "webp", "gif"].includes(extension)
        ? extension
        : "jpg";

      const filePath = `${user.id}/${Date.now()}.${safeExtension}`;

      const { error: uploadError } = await supabase.storage
        .from("profile-avatars")
        .upload(filePath, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        setError(`${text.uploadFailed}${uploadError.message}`);
        return;
      }

      const { data } = supabase.storage
        .from("profile-avatars")
        .getPublicUrl(filePath);

      updateField("avatar_url", data.publicUrl);
      setSuccess(text.imageUploaded);
    } catch {
      setError(text.uploadError);
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function resetChanges() {
    setProfile(savedProfile);
    setAvatarFailed(false);
    setError("");
    setSuccess(text.resetSuccess);
  }

  function removePhoto() {
    updateField("avatar_url", "");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user || saving || uploading) return;

    const displayName = profile.display_name.trim();
    const bio = profile.bio.trim();
    const avatarUrl = profile.avatar_url.trim();

    if (!displayName) {
      setError(text.enterDisplayName);
      return;
    }

    if (displayName.length > 80) {
      setError(text.nameTooLong);
      return;
    }

    if (bio.length > 300) {
      setError(text.bioTooLong);
      return;
    }

    if (avatarUrl) {
      try {
        const url = new URL(avatarUrl);
        if (url.protocol !== "https:" && url.protocol !== "http:") {
          throw new Error("Invalid URL");
        }
      } catch {
        setError(text.invalidUrl);
        return;
      }
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const updatedProfile: Profile = {
      display_name: displayName,
      class_level: profile.class_level,
      bio,
      avatar_url: avatarUrl,
    };

    try {
      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          display_name: updatedProfile.display_name,
          class_level: updatedProfile.class_level || null,
          bio: updatedProfile.bio || null,
          avatar_url: updatedProfile.avatar_url || null,
        })
        .eq("id", user.id);

      if (updateError) {
        setError(updateError.message);
        return;
      }

      setProfile(updatedProfile);
      setSavedProfile(updatedProfile);
      setSuccess(text.saveSuccess);
    } catch {
      setError(text.saveError);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <section className="profile-page">
        <div className="profile-loading">
          <LoaderCircle className="profile-spin" size={25} />
          <span>{text.loading}</span>
        </div>
      </section>
    );
  }

  return (
    <section className="profile-page">
      <header className="profile-heading">
        <div>
          <div className="profile-eyebrow">
            <span className="profile-eyebrow-line" />
            {text.eyebrow}
          </div>
          <h1>{text.title}<span>.</span></h1>
          <p className="profile-subtitle">{text.subtitle}</p>
        </div>
        <div className="profile-heading-icon">
          <UserRound size={25} strokeWidth={1.7} />
        </div>
      </header>

      {error && (
        <div className="profile-message profile-error" role="alert">
          <X size={17} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="profile-message profile-success" role="status">
          <CheckCircle2 size={17} />
          <span>{success}</span>
        </div>
      )}

      <div className="profile-layout">
        <aside className="profile-preview-card">
          <div className="profile-card-top">
            <span>{text.preview}</span>
            <span className="profile-live-indicator"><span /> {text.live}</span>
          </div>

          <div className="profile-avatar-wrap">
            <div className="profile-avatar">
              {profile.avatar_url && !avatarFailed ? (
                <img
                  src={profile.avatar_url}
                  alt={bn ? "প্রোফাইল ছবি" : "Profile avatar"}
                  onError={() => setAvatarFailed(true)}
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div className="profile-avatar-badge">
              <UserRound size={14} />
            </div>
          </div>

          <h2>{profile.display_name.trim() || text.yourName}</h2>
          <p className="profile-preview-class">
            <GraduationCap size={15} />
            {classOptions.find((item) => item.value === profile.class_level)?.[bn ? "bn" : "en"] ||
              profile.class_level ||
              text.student}
          </p>

          <p className={`profile-preview-bio ${!profile.bio.trim() ? "profile-empty-bio" : ""}`}>
            {profile.bio.trim() || text.emptyBio}
          </p>

          <div className="profile-preview-divider" />

          <div className="profile-info-row">
            <div className="profile-info-icon"><Mail size={16} /></div>
            <div>
              <span>{text.email}</span>
              <strong>{user?.email ?? text.noEmail}</strong>
            </div>
          </div>

          <div className="profile-privacy">
            <ShieldCheck size={17} />
            <div>
              <strong>{text.privateProfile}</strong>
              <span>{text.privacy}</span>
            </div>
          </div>

          <div className="profile-preview-footer">
            <span>STUDY BUDDY</span>
            <span>{text.personalProfile}</span>
          </div>
        </aside>

        <section className="profile-form-card">
          <div className="profile-form-heading">
            <div>
              <div className="profile-eyebrow">{text.accountDetails}</div>
              <h2>{text.editProfile}</h2>
              <p>{text.editSubtitle}</p>
            </div>
            <div className="profile-form-heading-icon"><Camera size={21} /></div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="profile-section-label">
              <span>01</span>
              {text.personalInfo}
            </div>

            <div className="profile-field">
              <label htmlFor="profile-name">{text.displayName}</label>
              <input
                id="profile-name"
                type="text"
                value={profile.display_name}
                onChange={(event) => updateField("display_name", event.target.value)}
                placeholder={text.enterName}
                maxLength={80}
                autoComplete="name"
                required
              />
              <small>{text.nameHint}</small>
            </div>

            <div className="profile-field">
              <label htmlFor="profile-class">{text.yourClass}</label>
              <select
                id="profile-class"
                value={profile.class_level}
                onChange={(event) => updateField("class_level", event.target.value)}
              >
                <option value="">{text.selectClass}</option>
                {classOptions.map((option) => (
                  <option value={option.value} key={option.value}>
                    {bn ? option.bn : option.en}
                  </option>
                ))}
              </select>
            </div>

            <div className="profile-field">
              <div className="profile-label-row">
                <label htmlFor="profile-bio">{text.aboutMe}</label>
                <span>{profile.bio.length}/300</span>
              </div>
              <textarea
                id="profile-bio"
                value={profile.bio}
                onChange={(event) => updateField("bio", event.target.value)}
                placeholder={text.bioPlaceholder}
                rows={4}
                maxLength={300}
              />
            </div>

            <div className="profile-section-label profile-section-spaced">
              <span>02</span>
              {text.picture}
            </div>

            <div className="profile-photo-box">
              <div className="profile-photo-icon"><ImageIcon size={21} /></div>
              <div className="profile-photo-content">
                <strong>{text.profileImage}</strong>
                <span>
                  {profile.avatar_url ? text.selectedImage : text.chooseImage}
                </span>
              </div>

              {profile.avatar_url && (
                <button
                  className="profile-remove-photo"
                  type="button"
                  onClick={removePhoto}
                  disabled={uploading}
                  title={text.removePhoto}
                  aria-label={text.removePhoto}
                >
                  <X size={17} />
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                void handleImageUpload(file);
              }}
            />

            <div className="profile-upload-area">
              <button
                className="profile-upload-button"
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? (
                  <LoaderCircle size={17} className="profile-spin" />
                ) : (
                  <Upload size={17} />
                )}
                {uploading
                  ? text.uploading
                  : profile.avatar_url
                    ? text.changePhoto
                    : text.uploadPhoto}
              </button>
              <span>{text.imageLimit}</span>
            </div>

            <div className="profile-form-bottom">
              <div className="profile-unsaved-status">
                <span className={hasChanges ? "is-unsaved" : "is-saved"} />
                {hasChanges ? text.unsaved : text.saved}
              </div>

              <div className="profile-actions">
                <button
                  className="profile-reset-button"
                  type="button"
                  onClick={resetChanges}
                  disabled={!hasChanges || saving || uploading}
                >
                  <RotateCcw size={16} />
                  {text.reset}
                </button>

                <button
                  className="profile-save-button"
                  type="submit"
                  disabled={saving || uploading || !hasChanges || !profile.display_name.trim()}
                >
                  {saving ? (
                    <LoaderCircle size={17} className="profile-spin" />
                  ) : (
                    <Save size={17} />
                  )}
                  {saving ? text.saving : text.save}
                </button>
              </div>
            </div>
          </form>
        </section>
      </div>
    </section>
  );
}
