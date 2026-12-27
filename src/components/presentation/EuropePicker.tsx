import { ChevronDown, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";
import { atlasCopy } from "./atlas-copy";
import { useStudyDestination } from "./study-destinations";

export function EuropePicker() {
  const { i18n } = useTranslation();
  const { selected, select, options, europe } = useStudyDestination();
  return (
    <label className="europe-picker">
      <MapPin aria-hidden="true" />
      <select
        value={selected}
        onChange={(e) => select(Number(e.currentTarget.value))}
        aria-label={atlasCopy(i18n.resolvedLanguage || "tr").choose}
      >
        <option value={0}>{europe.all}</option>
        {options.map((item) => (
          <option key={item.code} value={item.index}>
            {item.label}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" />
    </label>
  );
}
