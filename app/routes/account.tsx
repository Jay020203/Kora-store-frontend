// #region Imports
import { useCallback, useState } from "react";
import { useNavigate } from "react-router";
import { LogOut, MapPin, Pencil, Plus, Trash2, User } from "lucide-react";

import { AccountTabEnum } from "~/shared/enums";
import { ConfirmDialog } from "~/shared/components/ConfirmDialog";
import { ProtectedRoute } from "~/shared/components/ProtectedRoute";
import {
  EmptyState,
  ErrorState,
  PageLoader,
} from "~/shared/components/StateViews";
import { formatDate } from "~/shared/utils/format";
import {
  useAddresses,
  useCreateAddress,
  useDeleteAddress,
  useUpdateAddress,
  type Address,
  type AddressInput,
} from "~/features/account";
import { AddressFormModal } from "~/features/account/AddressFormModal";
import { ProfileForm } from "~/features/account/ProfileForm";
import { useAuth } from "~/features/auth";

import type { Route } from "./+types/account";
// #endregion

// #region Route Meta
export function meta({}: Route.MetaArgs) {
  return [{ title: "My Account — Kora Store" }];
}
// #endregion

// #region Content Component
function AccountContent() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<AccountTabEnum>(AccountTabEnum.PROFILE);

  const addressesQuery = useAddresses();
  const createAddress = useCreateAddress();
  const updateAddress = useUpdateAddress();
  const deleteAddress = useDeleteAddress();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [deletingAddress, setDeletingAddress] = useState<Address | null>(null);

  const handleLogout = useCallback(async () => {
    await logout();
    navigate("/");
  }, [logout, navigate]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setEditingAddress(null);
  }, []);

  const handleAddressSubmit = useCallback(
    async (input: AddressInput) => {
      if (editingAddress) {
        await updateAddress.mutateAsync({ id: editingAddress.id, input });
      } else {
        await createAddress.mutateAsync(input);
      }
    },
    [editingAddress, updateAddress, createAddress],
  );

  const addresses = addressesQuery.data ?? [];

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-header__title">My account</h1>
          <p className="page-header__subtitle">
            {user?.email} · Member since {formatDate(user?.createdAt)}
          </p>
        </div>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => void handleLogout()}
        >
          <LogOut size={15} aria-hidden="true" />
          Sign out
        </button>
      </header>

      <div className="tabs" role="tablist" aria-label="Account sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === AccountTabEnum.PROFILE}
          className={`tab-btn${tab === AccountTabEnum.PROFILE ? " is-active" : ""}`}
          onClick={() => setTab(AccountTabEnum.PROFILE)}
        >
          <User size={16} aria-hidden="true" />
          Profile details
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === AccountTabEnum.ADDRESSES}
          className={`tab-btn${tab === AccountTabEnum.ADDRESSES ? " is-active" : ""}`}
          onClick={() => setTab(AccountTabEnum.ADDRESSES)}
        >
          <MapPin size={16} aria-hidden="true" />
          Delivery addresses ({addresses.length})
        </button>
      </div>

      {tab === AccountTabEnum.PROFILE ? (
        <ProfileForm />
      ) : (
        <section className="stack-md">
          <div className="row-between">
            <h2 className="card-heading">Saved delivery addresses</h2>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => {
                setEditingAddress(null);
                setModalOpen(true);
              }}
            >
              <Plus size={15} aria-hidden="true" />
              Add address
            </button>
          </div>

          {addressesQuery.isLoading ? (
            <PageLoader label="Loading addresses..." />
          ) : addressesQuery.isError ? (
            <ErrorState
              title="Could not load addresses"
              error={addressesQuery.error}
              onRetry={() => void addressesQuery.refetch()}
            />
          ) : addresses.length === 0 ? (
            <EmptyState
              icon={<MapPin size={26} />}
              title="No saved addresses"
              description="Add a delivery address so you can complete checkout quickly."
              action={
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => {
                    setEditingAddress(null);
                    setModalOpen(true);
                  }}
                >
                  <Plus size={15} aria-hidden="true" />
                  Add your first address
                </button>
              }
            />
          ) : (
            <div className="address-grid">
              {addresses.map((addr) => (
                <article key={addr.id} className="card address-card">
                  <div className="row-between">
                    <span className="badge badge--brand">{addr.label}</span>
                  </div>
                  <strong>{addr.recipient}</strong>
                  <p className="muted-text text-xs">
                    {addr.line1}
                    {addr.line2 ? `, ${addr.line2}` : ""}
                    <br />
                    {addr.city}, {addr.state} {addr.postalCode}
                    <br />
                    {addr.country}
                    <br />
                    Phone: {addr.phone}
                  </p>
                  <div className="address-card__actions">
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => {
                        setEditingAddress(addr);
                        setModalOpen(true);
                      }}
                    >
                      <Pencil size={13} aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn--danger-outline btn--sm"
                      onClick={() => setDeletingAddress(addr)}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <AddressFormModal
        open={modalOpen}
        initial={editingAddress}
        defaultRecipient={user?.name ?? ""}
        defaultPhone={user?.phone ?? ""}
        isSaving={createAddress.isPending || updateAddress.isPending}
        onClose={closeModal}
        onSubmit={handleAddressSubmit}
      />

      <ConfirmDialog
        open={Boolean(deletingAddress)}
        title="Delete address?"
        description={`Are you sure you want to remove “${deletingAddress?.label ?? ""}” (${deletingAddress?.line1 ?? ""})?`}
        confirmLabel="Delete"
        danger
        isLoading={deleteAddress.isPending}
        onCancel={() => setDeletingAddress(null)}
        onConfirm={() => {
          if (!deletingAddress) return;
          deleteAddress.mutate(deletingAddress.id, {
            onSuccess: () => setDeletingAddress(null),
          });
        }}
      />
    </>
  );
}
// #endregion

// #region Page Component
export default function AccountPage() {
  return (
    <div className="container">
      <ProtectedRoute>
        <AccountContent />
      </ProtectedRoute>
    </div>
  );
}
// #endregion
