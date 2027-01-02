import { SORTS } from "../../hooks/useListingParams.js";
import Select from "../ui/Select.jsx";

const SortSelect = ({ value, onChange, className }) => (
  <Select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    prefix="Sort: "
    searchable={false}
    className={className}
  >
    {Object.entries(SORTS).map(([key, label]) => (
      <option key={key} value={key}>
        {label}
      </option>
    ))}
  </Select>
);

export default SortSelect;