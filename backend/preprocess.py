"""Extract car identity fields from the original Car Dekho dataset."""

from __future__ import annotations

import argparse
import os
import re
from collections import Counter, defaultdict
from pathlib import Path
from typing import Iterable

import pandas as pd


BACKEND_DIR = Path(__file__).resolve().parent
REQUIRED_COLUMNS = {
    "name",
    "year",
    "selling_price",
    "km_driven",
    "fuel",
    "seller_type",
    "transmission",
    "owner",
}
MULTI_WORD_BRANDS = ("Land Rover", "Mahindra Renault")
OWNER_CATEGORY_MAP = {
    "First Owner": "First Owner",
    "Second Owner": "Second Owner",
    "Third Owner": "Third or Above",
    "Fourth & Above Owner": "Third or Above",
    "Test Drive Car": "",
}
VARIANT_MARKERS = {
    "ABS", "AC", "AMT", "AT", "BS", "BSII", "BSIII", "BSIV", "BSV", "BSVI",
    "CDI", "CGI", "CRDI", "CVT", "DDIS", "DIESEL", "DLX", "DSG", "DSI",
    "ECO", "GL", "GLS", "GLX", "MPI", "MT", "OPT", "PETROL", "STD", "TDCI",
    "TDI", "VTVT", "W8", "W10", "W4", "XTA", "XZA", "ZDI", "ZDI+", "ZXI",
    "VXI", "LXI", "VDI", "LDI", "SDI", "ZETEC", "KAPPA", "REVOTRON",
    "MAGNA", "ASTA", "SPORTZ", "SPLENDOUR", "ERA", "EX", "LX", "S", "SX",
    "VX", "ZX", "XE", "XM", "XT", "XZ", "XZA+", "V", "Z",
}
ENGINE_TOKEN = re.compile(r"^\d+(?:\.\d+)?[A-Za-z]*$", re.IGNORECASE)
DECIMAL_ENGINE = re.compile(r"^\d+\.\d+")
YEAR_RANGE = re.compile(r"^\d{4}-\d{4}$")


def _brand_for_name(name: str, brand_prefixes: tuple[str, ...]) -> str | None:
    for brand in brand_prefixes:
        if name == brand or name.startswith(f"{brand} "):
            return brand
    return None


def _discover_brand_prefixes(names: Iterable[str]) -> tuple[str, ...]:
    unique_names = set(names)
    prefixes = {name.split()[0] for name in unique_names if name.split()}
    for brand in MULTI_WORD_BRANDS:
        if any(name == brand or name.startswith(f"{brand} ") for name in unique_names):
            prefixes.add(brand)
    return tuple(sorted(prefixes, key=lambda value: (-len(value.split()), -len(value), value.casefold())))


def _is_variant_marker(token: str) -> bool:
    upper_token = token.upper().strip(".,;:()[]")
    return bool(
        ENGINE_TOKEN.fullmatch(upper_token)
        or YEAR_RANGE.fullmatch(upper_token)
        or upper_token in VARIANT_MARKERS
    )


def normalize_owner_category(owner: str) -> str:
    try:
        return OWNER_CATEGORY_MAP[owner]
    except KeyError as error:
        raise ValueError(f"Unrecognized dataset owner value: {owner}") from error


def _discover_model_prefixes(
    brand_names: dict[str, set[str]],
) -> dict[str, set[tuple[str, ...]]]:
    candidates: dict[str, set[tuple[str, ...]]] = defaultdict(set)
    for brand, names in brand_names.items():
        for name in names:
            remaining = name[len(brand):].strip().split()
            marker_positions = [
                index for index, token in enumerate(remaining)
                if index > 0 and _is_variant_marker(token)
            ]
            max_model_length = min(marker_positions[0] if marker_positions else len(remaining), 3)
            for length in range(1, max_model_length + 1):
                candidates[brand].add(tuple(remaining[:length]))

    return {
        brand: {
            prefix
            for prefix in prefixes
            if sum(
                name.startswith(f"{brand} {' '.join(prefix)}")
                for name in brand_names[brand]
            ) >= 2
        }
        for brand, prefixes in candidates.items()
    }


def extract_car_identity(
    name: str,
    brand_prefixes: tuple[str, ...],
    model_prefixes: dict[str, set[tuple[str, ...]]],
) -> dict[str, str]:
    """Return parsed identity fields and an explicit review status."""
    brand = _brand_for_name(name, brand_prefixes)
    if brand is None:
        return {
            "brand": "",
            "model": "",
            "variant": "",
            "extraction_status": "unmatched_brand",
        }

    name_tokens = name[len(brand):].strip().split()
    matching_models = [
        prefix
        for prefix in model_prefixes.get(brand, set())
        if tuple(name_tokens[:len(prefix)]) == prefix
        and not DECIMAL_ENGINE.match(prefix[0])
        and len(prefix) <= 3
    ]
    if not matching_models:
        marker_positions = [
            index for index, token in enumerate(name_tokens)
            if index > 0 and _is_variant_marker(token)
        ]
        if not marker_positions or marker_positions[0] > 3:
            return {
                "brand": brand,
                "model": "",
                "variant": "",
                "extraction_status": "unmatched_model",
            }
        model_tokens = tuple(name_tokens[:marker_positions[0]])
        if not model_tokens or DECIMAL_ENGINE.match(model_tokens[0]):
            return {
                "brand": brand,
                "model": "",
                "variant": "",
                "extraction_status": "unmatched_model",
            }
    else:
        model_tokens = max(matching_models, key=len)
    model = " ".join(model_tokens)
    variant = " ".join(name_tokens[len(model_tokens):])
    return {
        "brand": brand,
        "model": model,
        "variant": variant,
        "extraction_status": "matched",
    }


def preprocess_dataset(input_path: Path, output_path: Path) -> pd.DataFrame:
    if not input_path.is_file():
        raise FileNotFoundError(f"Dataset not found: {input_path}")

    frame = pd.read_csv(input_path)
    missing_columns = sorted(REQUIRED_COLUMNS - set(frame.columns))
    if missing_columns:
        raise ValueError(f"Dataset is missing required columns: {', '.join(missing_columns)}")
    if frame["name"].isna().any():
        raise ValueError("Dataset contains rows without a car name; review the source CSV.")
    unknown_owners = sorted(set(frame["owner"].dropna()) - set(OWNER_CATEGORY_MAP))
    if unknown_owners:
        raise ValueError(f"Dataset contains unrecognized owner values: {', '.join(unknown_owners)}")

    names = frame["name"].astype(str)
    brand_prefixes = _discover_brand_prefixes(names)
    distinct_names_by_brand: dict[str, set[str]] = defaultdict(set)
    for name in names.unique():
        brand = _brand_for_name(name, brand_prefixes)
        if brand:
            distinct_names_by_brand[brand].add(name)
    model_prefixes = _discover_model_prefixes(distinct_names_by_brand)

    extracted = pd.DataFrame(
        [extract_car_identity(name, brand_prefixes, model_prefixes) for name in names],
        index=frame.index,
    )
    processed = pd.concat([frame.copy(), extracted], axis=1)
    processed["owner_category"] = processed["owner"].map(normalize_owner_category)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    processed.to_csv(output_path, index=False)

    review_path = output_path.with_name("extraction_review.csv")
    review = processed.loc[
        processed["extraction_status"] != "matched",
        ["name", "brand", "model", "extraction_status"],
    ]
    review = review.drop_duplicates()
    review.to_csv(review_path, index=False)

    status_counts = Counter(processed["extraction_status"])
    brands = sorted(processed.loc[processed["extraction_status"] == "matched", "brand"].unique())
    print(f"Processed {len(processed)} source rows without modifying the input CSV.")
    print(f"Matched rows: {status_counts['matched']}; unique names for review: {len(review)}")
    print(f"Extracted brands ({len(brands)}): {', '.join(brands)}")
    print(f"Processed dataset: {output_path}")
    print(f"Unmatched records for review: {review_path}")
    return processed


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--input",
        type=Path,
        default=None,
        help="Path to the original Car Dekho CSV (or set CAR_DATASET_PATH).",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=BACKEND_DIR / "processed_cars.csv",
        help="Output path for the processed dataset.",
    )
    args = parser.parse_args()
    source = args.input
    if source is None and os.getenv("CAR_DATASET_PATH"):
        source = Path(os.environ["CAR_DATASET_PATH"])
    if source is None:
        parser.error("Provide --input or set CAR_DATASET_PATH to the original CSV.")
    preprocess_dataset(source, args.output)


if __name__ == "__main__":
    main()
