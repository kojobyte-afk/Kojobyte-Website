"use client";

import type { ActionResult } from "@/lib/admin/result";
import type { MediaOption } from "@/lib/admin/media";
import { ADMIN_ROLES, ROLE_LABELS } from "@/lib/auth/roles";
import { ActionForm, CheckboxField, SelectField, TextAreaField, TextField } from "./form";
import { MediaPicker } from "./media-picker";
import { Repeater } from "./repeater";

const roleOptions = ADMIN_ROLES.map((r) => ({ value: r, label: ROLE_LABELS[r] }));

export function EnquiryStatusForm({ action, status }: { action: (fd: FormData) => Promise<ActionResult>; status: string }) {
  return (
    <ActionForm action={action} submitLabel="Update status" submitVariant="outline">
      <SelectField
        name="status"
        label="Status"
        defaultValue={status}
        options={[
          { value: "new", label: "New" },
          { value: "reviewed", label: "Reviewed" },
          { value: "responded", label: "Responded" },
          { value: "archived", label: "Archived" },
        ]}
      />
    </ActionForm>
  );
}

export function InviteForm({ action }: { action: (fd: FormData) => Promise<ActionResult> }) {
  return (
    <ActionForm action={action} submitLabel="Send invitation" pendingLabel="Sending…" onSuccess={(_, f) => f.reset()}>
      <div className="grid gap-5 sm:grid-cols-3">
        <TextField name="full_name" label="Name" />
        <TextField name="email" label="Email" type="email" />
        <SelectField name="role" label="Role" defaultValue="content_admin" options={roleOptions} />
      </div>
    </ActionForm>
  );
}

export function UserRowForm({
  action,
  role,
  isActive,
  isSelf,
}: {
  action: (fd: FormData) => Promise<ActionResult>;
  role: string;
  isActive: boolean;
  isSelf: boolean;
}) {
  return (
    <ActionForm action={action} submitLabel="Save" submitVariant="outline" className="space-y-3">
      <div className="flex flex-wrap items-end gap-5">
        <SelectField name="role" label="Role" defaultValue={role} options={roleOptions} fieldClassName="min-w-48" disabled={isSelf} />
        {isSelf ? <input type="hidden" name="role" value={role} /> : null}
        {isSelf ? (
          <input type="hidden" name="is_active" value="true" />
        ) : (
          <CheckboxField name="is_active" label="Active" defaultChecked={isActive} />
        )}
      </div>
    </ActionForm>
  );
}

export type SettingsValues = {
  company_name: string;
  tagline: string;
  company_description: string;
  city: string;
  country: string;
  phone: string;
  phone_e164: string;
  email: string;
  social_links: { label: string; url: string }[];
  site_url: string;
  seo_description: string;
  footer_description: string;
  logo_id: string | null;
  favicon_id: string | null;
  privacy_policy: string;
  terms: string;
  show_news: boolean;
  show_careers: boolean;
};

const textHint = "Separate paragraphs with a blank line. Start a line with “## ” for a heading and “- ” for a bullet.";

export function SettingsForm({
  action,
  values,
  media,
}: {
  action: (fd: FormData) => Promise<ActionResult>;
  values: SettingsValues;
  media: MediaOption[];
}) {
  return (
    <ActionForm action={action} submitLabel="Save settings">
      <fieldset className="space-y-5 rounded-lg border border-border p-5">
        <legend className="px-2 font-heading text-sm font-bold">Company</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField name="company_name" label="Company name" defaultValue={values.company_name} />
          <TextField name="tagline" label="Tagline" defaultValue={values.tagline} />
        </div>
        <TextAreaField name="company_description" label="Company description" rows={3} defaultValue={values.company_description} />
        <div className="grid gap-5 lg:grid-cols-2">
          <MediaPicker name="logo_id" label="Logo" kind="image" options={media} defaultValue={values.logo_id} hint="Replaces the text logo in the header. Leave empty to keep the text lock-up." />
          <MediaPicker name="favicon_id" label="Favicon" kind="image" options={media} defaultValue={values.favicon_id} hint="Square PNG, at least 512 × 512." />
        </div>
      </fieldset>

      <fieldset className="space-y-5 rounded-lg border border-border p-5">
        <legend className="px-2 font-heading text-sm font-bold">Contact details</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField name="city" label="City" defaultValue={values.city} />
          <TextField name="country" label="Country" defaultValue={values.country} />
          <TextField name="phone" label="Phone (as displayed)" defaultValue={values.phone} />
          <TextField name="phone_e164" label="Phone (international)" defaultValue={values.phone_e164} placeholder="+233505916992" hint="Used for tap-to-call links." />
          <TextField name="email" label="Official email" type="email" defaultValue={values.email} hint="Hidden on the website while empty." fieldClassName="sm:col-span-2" />
        </div>
        <Repeater
          name="social_links"
          label="Social links"
          addLabel="Add social link"
          hint="Add only verified official accounts. Hidden while empty."
          columns={[
            { key: "label", label: "Label (e.g. LinkedIn)" },
            { key: "url", label: "Link (https://…)" },
          ]}
          defaultValue={values.social_links}
        />
      </fieldset>

      <fieldset className="space-y-5 rounded-lg border border-border p-5">
        <legend className="px-2 font-heading text-sm font-bold">SEO and footer</legend>
        <TextField name="site_url" label="Website address" type="url" defaultValue={values.site_url} />
        <TextAreaField name="seo_description" label="Default meta description" rows={2} defaultValue={values.seo_description} />
        <TextAreaField name="footer_description" label="Footer text" rows={2} defaultValue={values.footer_description} />
      </fieldset>

      <fieldset className="space-y-5 rounded-lg border border-border p-5">
        <legend className="px-2 font-heading text-sm font-bold">Legal pages</legend>
        <TextAreaField name="privacy_policy" label="Privacy Policy" rows={12} defaultValue={values.privacy_policy} hint={`${textHint} While empty, the draft text is shown.`} />
        <TextAreaField name="terms" label="Terms & Conditions" rows={12} defaultValue={values.terms} hint={`${textHint} While empty, the draft text is shown.`} />
      </fieldset>

      <fieldset className="space-y-4 rounded-lg border border-border p-5">
        <legend className="px-2 font-heading text-sm font-bold">Sections</legend>
        <CheckboxField name="show_news" label="Show News & Insights" hint="Appears once at least one article is published (built in Phase 9)." defaultChecked={values.show_news} />
        <CheckboxField name="show_careers" label="Show Careers" hint="Appears once at least one vacancy is open (built in Phase 9)." defaultChecked={values.show_careers} />
      </fieldset>
    </ActionForm>
  );
}
