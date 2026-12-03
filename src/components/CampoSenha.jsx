import { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { classeRotulo, classeCampo } from "./TelaAcesso";

export default function CampoSenha({
  id,
  label,
  name = "senha",
  value,
  onChange,
  autoComplete = "current-password",
  placeholder,
  minLength,
  required = true,
  ariaDescribedby,
}) {
  const [visivel, setVisivel] = useState(false);

  return (
    <div>
      <label htmlFor={id} className={classeRotulo}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visivel ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          minLength={minLength}
          aria-describedby={ariaDescribedby}
          className={`${classeCampo} pr-12`}
          placeholder={placeholder}
          required={required}
        />
        <button
          type="button"
          onClick={() => setVisivel((anterior) => !anterior)}
          aria-label={visivel ? "Ocultar senha" : "Mostrar senha"}
          className="absolute inset-y-0 right-0 flex items-center px-4 text-[#1f3f80]/50 transition hover:text-[#2a5bbd]"
        >
          {visivel ? (
            <FiEyeOff size={20} aria-hidden="true" />
          ) : (
            <FiEye size={20} aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
