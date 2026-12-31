import unittest

from preprocess import (
    _discover_brand_prefixes,
    _discover_model_prefixes,
    extract_car_identity,
    normalize_owner_category,
)


class ExtractCarIdentityTests(unittest.TestCase):
    def setUp(self):
        names = [
            "Maruti 800 AC",
            "Maruti 800 DX",
            "Maruti Swift VXI",
            "Maruti Swift ZXI",
            "Maruti Celerio Green VXI",
            "Maruti Celerio VXI",
            "Maruti Celerio ZXI",
            "Toyota Innova 2.5 G (Diesel) 7 Seater",
            "Mahindra Scorpio 1.99 S10",
            "Tata Indigo Grand Petrol",
            "Tata Indigo GLS",
            "BMW 3 Series 320d Sport Line",
            "BMW 3 Series 320d Luxury Line",
            "Land Rover Range Rover Evoque 2.2L Dynamic",
            "Land Rover Discovery Sport TD4 HSE 7S",
            "Land Rover Discovery Sport SD4 HSE Luxury",
            "Mahindra Renault Logan 1.5 DLS",
            "Mahindra Renault Logan 1.4 GLX Petrol",
            "Mystery Roadster",
        ]
        self.brands = _discover_brand_prefixes(names)
        names_by_brand = {}
        for name in names:
            brand = next(
                (prefix for prefix in self.brands if name.startswith(f"{prefix} ")),
                None,
            )
            if brand:
                names_by_brand.setdefault(brand, set()).add(name)
        self.models = _discover_model_prefixes(names_by_brand)

    def test_extracts_expected_single_and_multiword_models(self):
        cases = {
            "Maruti 800 AC": ("Maruti", "800", "AC"),
            "Maruti Swift VXI": ("Maruti", "Swift", "VXI"),
            "Maruti Celerio Green VXI": ("Maruti", "Celerio", "Green VXI"),
            "Toyota Innova 2.5 G (Diesel) 7 Seater": (
                "Toyota",
                "Innova",
                "2.5 G (Diesel) 7 Seater",
            ),
            "Mahindra Scorpio 1.99 S10": ("Mahindra", "Scorpio", "1.99 S10"),
            "Tata Indigo Grand Petrol": ("Tata", "Indigo", "Grand Petrol"),
            "BMW 3 Series 320d Sport Line": (
                "BMW",
                "3 Series",
                "320d Sport Line",
            ),
            "Land Rover Range Rover Evoque 2.2L Dynamic": (
                "Land Rover",
                "Range Rover Evoque",
                "2.2L Dynamic",
            ),
            "Land Rover Discovery Sport TD4 HSE 7S": (
                "Land Rover",
                "Discovery Sport",
                "TD4 HSE 7S",
            ),
            "Mahindra Renault Logan 1.5 DLS": (
                "Mahindra Renault",
                "Logan",
                "1.5 DLS",
            ),
        }
        for name, expected in cases.items():
            with self.subTest(name=name):
                result = extract_car_identity(name, self.brands, self.models)
                self.assertEqual(
                    (result["brand"], result["model"], result["variant"]),
                    expected,
                )
                self.assertEqual(result["extraction_status"], "matched")

    def test_unrecognized_model_is_marked_for_review(self):
        result = extract_car_identity("Mystery Roadster", self.brands, self.models)
        self.assertEqual(result["extraction_status"], "unmatched_model")
        self.assertEqual(result["model"], "")

    def test_owner_categories_are_grouped_as_requested(self):
        self.assertEqual(normalize_owner_category("First Owner"), "First Owner")
        self.assertEqual(normalize_owner_category("Second Owner"), "Second Owner")
        self.assertEqual(normalize_owner_category("Third Owner"), "Third or Above")
        self.assertEqual(
            normalize_owner_category("Fourth & Above Owner"),
            "Third or Above",
        )
        self.assertEqual(normalize_owner_category("Test Drive Car"), "")


if __name__ == "__main__":
    unittest.main()
