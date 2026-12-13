"use client";
import { tr } from "../lib/messages";

import { useEffect, useRef, useState } from "react";
import { phone, tel, path } from "../lib/site";
import { validateOrder, visibleFields } from "../lib/order-fields.mjs";
import "./order-form.css";

function fieldError(lang, message) {
  const prefix = ["We open at ", "Enter a whole number"].find(value => message.startsWith(value));
  return prefix ? tr(lang, prefix) + message.slice(prefix.length) : tr(lang, message);
}

export default function OrderForm({ section, lang, title, contact }) {
  const en = lang !== "ru";
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState("");
  const [receipt, setReceipt] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [ready, setReady] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const request = useRef(null);
  const result = useRef(null);
  const form = useRef(null);
  const focusError = useRef(false);
  const fields = visibleFields(section, values, en).map(field => ({
    ...field,
    label: tr(lang, field.label),
    compact: tr(lang, field.compact),
    placeholder: tr(lang, field.placeholder),
    options: field.options?.map(([id, ru, english]) => [id, ru, tr(lang, english)]),
  }));

  useEffect(() => {
    let active = true;
    async function checkService() {
      try {
        const response = await fetch(path("/api/orders/"), {
          method: "HEAD", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(5000),
        });
        if (active) setUnavailable(response.status === 404 || response.status === 405 ||
          response.headers.get("content-type")?.includes("text/html"));
      } catch {
        // A temporary connection problem should not prevent a later submission.
      } finally {
        if (active) setReady(true);
      }
    }
    setHydrated(true);
    checkService();
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (receipt) result.current?.focus();
    else if (focusError.current) form.current?.querySelector("[aria-invalid=true]")?.focus();
    focusError.current = false;
  }, [errors, receipt]);

  function change(name, value) {
    setValues(previous => ({ ...previous, [name]: value }));
    if (errors[name]) setErrors(previous => ({ ...previous, [name]: undefined }));
    setFailure("");
  }

  async function submit(event) {
    event.preventDefault();
    if (!ready || unavailable || sending) return;
    const checked = validateOrder(section, values, en);
    focusError.current = true;
    setErrors(checked.errors);
    if (Object.keys(checked.errors).length) return;
    setSending(true);
    setFailure("");
    try {
      const signature = JSON.stringify(checked.data);
      if (request.current?.signature !== signature) {
        const token = Array.from(crypto.getRandomValues(new Uint8Array(18)),
          byte => byte.toString(16).padStart(2, "0")).join("");
        request.current = { token, signature };
      }
      const response = await fetch(path("/api/orders/"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, lang, values: checked.data, token: request.current.token }),
        signal: AbortSignal.timeout(15000),
        redirect: "error",
      });
      if (response.status === 429) {
        setFailure(en ? tr(lang, "Please wait a minute and try again.") : "Подождите минуту и попробуйте ещё раз.");
        return;
      }
      const body = await response.json();
      if (response.status === 422 && body.errors) {
        focusError.current = true;
        setErrors(body.errors);
        return;
      }
      if (!response.ok || !body.id) throw new Error("Missing receipt");
      setReceipt(body.id);
      setValues({});
      request.current = null;
    } catch {
      setFailure(en ? tr(lang, "We couldn’t confirm receipt. Try again or call the restaurant.")
        : "Не удалось подтвердить приём заявки. Повторите отправку или позвоните в ресторан.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="service-inquiry" id="order" aria-labelledby="order-title" tabIndex={-1}>
      <div className="order-intro">
        <h2 id="order-title">{title}</h2>
        <p>{unavailable ? (en ? tr(lang, "Online requests are unavailable. Please call the restaurant.")
          : "Онлайн-заявки сейчас недоступны. Позвоните в ресторан, чтобы оформить заказ.") : contact}</p>
        <div className="order-links">
          <a className="service-contact" href={tel} data-action="phone_click">{phone}</a>
          {!receipt && !unavailable && <small className="order-required">{en ? tr(lang, "* Required") : "* Обязательные поля"}</small>}
        </div>
      </div>
      {receipt ? (
        <div className="order-receipt" role="status" tabIndex={-1} ref={result}>
          <h3>{en ? tr(lang, "Request received") : "Заявка принята"}</h3>
          <p>№ {receipt}</p>
          <p>{section === "rendez-vous"
            ? (en ? tr(lang, "The restaurant will contact you to confirm your table and preferences.") : "Администратор свяжется с вами для подтверждения брони и пожеланий.")
            : en ? tr(lang, "This number confirms receipt of your request. The restaurant confirms the order separately.")
            : "Номер подтверждает приём заявки. Сам заказ ресторан подтверждает отдельно."}</p>
          <button type="button" className="btn btn-line" onClick={() => {
            setReceipt("");
            requestAnimationFrame(() => form.current?.querySelector("input, select")?.focus());
          }}>{en ? tr(lang, "New request") : "Новая заявка"}</button>
        </div>
      ) : (
        <form ref={form} method="post" action={path("/api/orders/")} noValidate onSubmit={submit}
          aria-labelledby="order-title" aria-busy={sending}>
          <fieldset disabled={!hydrated || sending || unavailable}>
            {fields.map(({ key, label, compact, options, type = "text", optional, wide, ...props }) => {
              if (type === "multiple") {
                const selected = values[key] || [];
                return (
                  <div className="order-field wide" key={key}>
                    <div id={"order-" + key}>{label}</div>
                    <div className="wish-options" role="group" aria-labelledby={"order-" + key}>
                      {options.map(([id, ru, english]) => {
                        const pressed = selected.includes(id);
                        return (
                          <button key={id} type="button" aria-pressed={pressed} onClick={() => {
                            const value = pressed ? selected.filter(item => item !== id) : [...selected, id];
                            change(key, value);
                          }}>
                            <span aria-hidden="true">{pressed ? "✓" : "+"}</span> {en ? english : ru}
                          </button>
                        );
                      })}
                    </div>
                    {errors[key] && <span role="alert">{fieldError(lang, errors[key])}</span>}
                  </div>
                );
              }
              const input = {
                id: "order-" + key, name: key, required: !optional,
                value: values[key] || "", onChange: event => change(key, event.target.value),
                "aria-invalid": errors[key] ? true : undefined,
                "aria-describedby": errors[key] ? "error-" + key : undefined,
              };
              return (
                <div key={key} className={wide ? "order-field wide" : "order-field"}>
                  <label htmlFor={input.id}>{compact
                    ? <><span className="order-full-label">{label}</span><span className="order-short-label">{compact}</span></>
                    : label}{optional
                    ? <small>{en ? tr(lang, " optional") : " необязательно"}</small>
                    : <span aria-hidden="true" className="order-required"> *</span>}</label>
                  {options ? (
                    <div className="order-select">
                      <select {...input}>
                        <option value="">{en ? tr(lang, "Select") : "Выберите"}</option>
                        {options.map(([id, ru, english]) => <option key={id} value={id}>{en ? english : ru}</option>)}
                      </select>
                      {input.value && <span aria-hidden="true">{options.find(([id]) => id === input.value)?.[en ? 2 : 1]}</span>}
                    </div>
                  ) : type === "textarea" ? (
                    <textarea {...input} {...props} rows={3} />
                  ) : <input {...input} {...props} min={type === "date" && !ready ? undefined : props.min} type={type} />}
                  {errors[key] && <span id={"error-" + key}>{fieldError(lang, errors[key])}</span>}
                </div>
              );
            })}
          </fieldset>
          {failure && <p className="order-error" role="alert">{failure}</p>}
          <button type="submit" className="service-action" disabled={!ready || sending || unavailable}>
            {unavailable ? (en ? tr(lang, "Online requests unavailable") : "Приём заявок недоступен") :
              sending ? (en ? tr(lang, "Sending…") : "Отправляем…") : (en ? tr(lang, "Submit request") : "Отправить заявку")}
          </button>
          <noscript>{en ? tr(lang, "Please call to place your order.") : "Для оформления позвоните в ресторан."}</noscript>
        </form>
      )}
    </section>
  );
}
