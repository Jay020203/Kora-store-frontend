// #region Imports
import { memo } from "react";

import { FormInput } from "~/shared/components/FormInput";

import { useProfileForm } from "./useProfileForm";
// #endregion

// #region Component
export const ProfileForm = memo(function ProfileForm() {
  const {
    control,
    watchedName,
    isDirty,
    savedNotice,
    serverError,
    busy,
    handleDiscard,
    handleSubmit,
  } = useProfileForm();

  return (
    <section className="card card--padded account-profile-card">
      <div className="row-between mb-md">
        <h2 className="card-heading">Personal information</h2>
        {watchedName.trim() && (
          <span className="muted-text text-xs">Display name: {watchedName.trim()}</span>
        )}
      </div>

      {savedNotice && !isDirty && (
        <div className="alert alert--success mb-md" role="status">
          <span>Your profile changes have been saved.</span>
        </div>
      )}

      {serverError && (
        <div className="alert alert--error mb-md" role="alert">
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="stack-md" noValidate>
        <FormInput
          id="prof-name"
          name="name"
          control={control}
          label="Full name *"
          autoComplete="name"
        />

        <FormInput
          id="prof-email"
          name="email"
          control={control}
          label="Email address *"
          type="email"
          autoComplete="email"
        />

        <FormInput
          id="prof-phone"
          name="phone"
          control={control}
          label="Phone number"
          type="tel"
          autoComplete="tel"
          placeholder="9999999999"
        />

        <div className="inline-gap">
          <button
            type="submit"
            className="btn btn--primary"
            disabled={busy || !isDirty}
          >
            {busy && <span className="spinner" aria-hidden="true" />}
            Save changes
          </button>
          {isDirty && (
            <button
              type="button"
              className="btn btn--ghost"
              disabled={busy}
              onClick={handleDiscard}
            >
              Discard changes
            </button>
          )}
        </div>
      </form>
    </section>
  );
});
// #endregion
