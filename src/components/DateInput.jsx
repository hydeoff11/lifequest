import { useEffect, useState } from "react";

const isoToBr = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : "");

function brToIso(br) {
  const m = br.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const [, d, mo, y] = m;
  const dt = new Date(Number(y), Number(mo) - 1, Number(d));
  if (dt.getFullYear() !== Number(y) || dt.getMonth() !== Number(mo) - 1 || dt.getDate() !== Number(d))
    return null;
  return `${y}-${mo}-${d}`;
}

// Campo de data dd/mm/aaaa que guarda ISO (YYYY-MM-DD) internamente.
export default function DateInput({ value, onChange, className = "" }) {
  const [text, setText] = useState(() => isoToBr(value));

  useEffect(() => {
    setText(isoToBr(value));
  }, [value]);

  const handleChange = (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 8);
    let out = digits;
    if (digits.length > 2) out = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    if (digits.length > 4) out = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    setText(out);
    onChange(brToIso(out) || "");
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      placeholder="dd/mm/aaaa"
      value={text}
      onChange={handleChange}
      className={className}
    />
  );
}
