import { ChevronDown } from "lucide-react";
import { useId } from "react";
import { useMessage } from "@/i18n/useMessage";
import { parseRegion } from "../filters";
import { areaLabel } from "../labels";
import { REGIONS, type Region } from "../vocabulary";

interface RegionFilterProps {
  value: Region | null;
  onChange: (region: Region | null) => void;
}

const OPTIONS = [null, ...REGIONS] as const;

/** The same choice as a list on wide screens and a select on small ones. */
export function RegionRadios({
  value,
  onChange,
}: RegionFilterProps): React.JSX.Element {
  const t = useMessage();
  const name = useId();

  return (
    <fieldset>
      <legend className="mb-1.5 font-medium">{t("facet.region")}</legend>
      {OPTIONS.map((region) => (
        <label
          key={region ?? "all"}
          className="flex min-h-7 cursor-pointer items-center gap-2.5 text-body-sm text-content-muted has-checked:text-content hover:text-content"
        >
          <input
            type="radio"
            name={name}
            checked={value === region}
            onChange={() => {
              onChange(region);
            }}
            className="size-4 shrink-0 accent-primary"
          />
          {t(region ? areaLabel[region] : "area.all")}
        </label>
      ))}
    </fieldset>
  );
}

export function RegionSelect({
  value,
  onChange,
}: RegionFilterProps): React.JSX.Element {
  const t = useMessage();
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-body-sm">
        {t("facet.region")}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value ?? ""}
          onChange={(event) => {
            onChange(parseRegion(event.target.value));
          }}
          className="h-11 w-full appearance-none rounded-md border border-edge bg-surface-field pr-9 pl-3 text-base"
        >
          {OPTIONS.map((region) => (
            <option key={region ?? "all"} value={region ?? ""}>
              {t(region ? areaLabel[region] : "area.all")}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-content-muted"
        />
      </div>
    </div>
  );
}
