import React, { useEffect, useRef, useState } from "react";
import { X, Eye, EyeOff, ArrowRight } from "lucide-react";
import { api, Brand } from "./shared";

function Field({
  label,
  name,
  value,
  type = "text",
  required = true,
  ...props
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label>
      {label}
      <div className="input">
        <input
          {...props}
          type={visible ? "text" : type}
          name={name}
          required={required}
          maxLength={120}
          defaultValue={value}
        />
        {type === "password" && (
          <button
            type="button"
            title={visible ? "Masquer" : "Afficher"}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        )}
      </div>
    </label>
  );
}
export function Login({ refresh }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    try {
      await refreshAfterLogin(fields);
    } catch (err) {
      setError(err.status ? err.message : "Serveur inaccessible.");
    } finally {
      setBusy(false);
    }
  }
  async function refreshAfterLogin(fields) {
    await api("login", fields);
    await refresh();
  }
  return (
    <div className="login">
      <div className="card">
        <Brand />
        <form onSubmit={submit}>
          <h1>Connexion</h1>
          <p>Accédez à votre espace de gestion de stock.</p>
          <Field label="Identifiant" name="login" autoComplete="username" />
          <Field
            label="Mot de passe"
            name="password"
            type="password"
            autoComplete="current-password"
          />
          {error && <p role="alert">{error}</p>}
          <button className="primary" disabled={busy}>
            Se connecter
            <ArrowRight size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
const titles = {
  products: "un produit",
  categories: "une catégorie",
  users: "un employé",
};
// GST-3, GST-4, GST-5 : Saisie et confirmation de suppression
export function Editor({ modal, data, close, refresh, success }) {
  const { kind, row = {}, remove } = modal;
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  const title = remove
    ? "Confirmer la suppression"
    : (row.id ? "Modifier " : "Ajouter ") + titles[kind];
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const fields = Object.fromEntries(new FormData(e.currentTarget));
      await api(
        kind + (row.id ? "/" + row.id : ""),
        fields,
        remove ? "DELETE" : row.id ? "PUT" : "POST",
      );
      await refresh();
      close();
      success(remove ? "Suppression effectuée." : "Enregistrement effectué.");
    } catch (err) {
      setError(err.status ? err.message : "Serveur inaccessible.");
      if (err.status === 401) await refresh();
    } finally {
      setBusy(false);
    }
  }
  function select(label, name, items, optional = false) {
    return (
      <label>
        {label}
        <select name={name} required={!optional} defaultValue={row[name] || ""}>
          <option value="">{optional ? "Aucun" : "Sélectionner"}</option>
          {items.map((i) => (
            <option key={i.id} value={i.id}>
              {i.name}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <dialog ref={ref} onCancel={close}>
      <form onSubmit={save}>
        <div className="sectionHead">
          <h2>{title}</h2>
          <button title="Fermer" type="button" onClick={close}>
            <X />
          </button>
        </div>
        {remove ? (
          <p>Supprimer « {row.name} » ? Cette action est définitive.</p>
        ) : (
          <>
            <Field label="Nom" name="name" value={row.name} />
            {kind === "products" && (
              <>
                <Field label="Référence" name="ref" value={row.ref} />
                {select("Catégorie", "category", data.categories)}
                {!data.categories.length && (
                  <p>Créez une catégorie avant d’ajouter un produit.</p>
                )}
                {!row.id && (
                  <Field
                    label="Stock initial"
                    name="stock"
                    type="number"
                    min="0"
                    value={0}
                  />
                )}
              </>
            )}
            {/* GST-16 : Création du compte ou modification du mot de passe */}
            {kind === "users" && (
              <>
                <Field label="Identifiant" name="login" value={row.login} />
                <Field
                  label={
                    row.id
                      ? "Nouveau mot de passe (facultatif)"
                      : "Mot de passe"
                  }
                  name="password"
                  type="password"
                  required={!row.id}
                  minLength={8}
                  autoComplete="new-password"
                />
                <small>8 caractères minimum</small>
              </>
            )}
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <footer>
          <button type="button" className="secondary" onClick={close}>
            Annuler
          </button>
          <button
            disabled={busy}
            className={remove ? "primary delete" : "primary"}
          >
            {remove ? "Supprimer" : "Enregistrer"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
