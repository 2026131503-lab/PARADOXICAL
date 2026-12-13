/* PARADOXICAL | Initial product catalogue. */

// Demo resale listings; supplied photos. Metadata is illustrative.
const products = [
    {
        "id": 1,
        "brand": "Harshlove",
        "name": "Graphic Mesh Jersey",
        "category": "Jersey",
        "price": 120,
        "size": "L",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-1-0.webp",
        "images": [
            "assets/pdx-1-0.webp",
            "assets/pdx-1-1.webp"
        ]
    },
    {
        "id": 2,
        "brand": "NEXGEN (unverified)",
        "name": "Floral Lace Jeans — Blue",
        "category": "Bottoms",
        "price": 140,
        "size": "M",
        "condition": "8/10",
        "stock": 1,
        "image": "assets/pdx-2-0.webp",
        "images": [
            "assets/pdx-2-0.webp",
            "assets/pdx-2-1.webp"
        ]
    },
    {
        "id": 3,
        "brand": "NEXGEN (unverified)",
        "name": "Floral Lace Jeans — Black/Red",
        "category": "Bottoms",
        "price": 150,
        "size": "L",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-3-0.webp",
        "images": [
            "assets/pdx-3-0.webp",
            "assets/pdx-3-1.webp"
        ]
    },
    {
        "id": 4,
        "brand": "MERTRA",
        "name": "Monogram Leather Jacket — Black",
        "category": "Outerwear",
        "price": 650,
        "size": "L",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-4-0.webp",
        "images": [
            "assets/pdx-4-0.webp",
            "assets/pdx-4-1.webp",
            "assets/pdx-4-2.webp"
        ]
    },
    {
        "id": 5,
        "brand": "MERTRA",
        "name": "Transforma Bag V2",
        "category": "Accessories",
        "price": 320,
        "size": "One size",
        "condition": "8/10",
        "stock": 1,
        "image": "assets/pdx-5-0.webp",
        "images": [
            "assets/pdx-5-0.webp",
            "assets/pdx-5-1.webp",
            "assets/pdx-5-2.webp"
        ]
    },
    {
        "id": 6,
        "brand": "ALL_LOVE",
        "name": "Lace Jersey — Blue",
        "category": "Jersey",
        "price": 150,
        "size": "L",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-6-0.webp",
        "images": [
            "assets/pdx-6-0.webp",
            "assets/pdx-6-1.webp"
        ]
    },
    {
        "id": 7,
        "brand": "ALL_LOVE",
        "name": "Lace Jersey — Red",
        "category": "Jersey",
        "price": 150,
        "size": "M",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-7-0.webp",
        "images": [
            "assets/pdx-7-0.webp",
            "assets/pdx-7-1.webp"
        ]
    },
    {
        "id": 8,
        "brand": "ALL_LOVE",
        "name": "Lace Jersey — Black",
        "category": "Jersey",
        "price": 150,
        "size": "L",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-8-0.webp",
        "images": [
            "assets/pdx-8-0.webp",
            "assets/pdx-8-1.webp"
        ]
    },
    {
        "id": 9,
        "brand": "ALL_LOVE",
        "name": "I Love AL Tee — White",
        "category": "T-shirt",
        "price": 85,
        "size": "M",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-9-0.webp",
        "images": [
            "assets/pdx-9-0.webp"
        ]
    },
    {
        "id": 10,
        "brand": "ALL_LOVE",
        "name": "I Love AL Tee — Black",
        "category": "T-shirt",
        "price": 85,
        "size": "L",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-10-0.webp",
        "images": [
            "assets/pdx-10-0.webp"
        ]
    },
    {
        "id": 11,
        "brand": "Brand unverified",
        "name": "Leather Jacket — Burgundy",
        "category": "Outerwear",
        "price": 350,
        "size": "L",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-11-0.webp",
        "images": [
            "assets/pdx-11-0.webp",
            "assets/pdx-11-1.webp"
        ]
    },
    {
        "id": 12,
        "brand": "ALL_LOVE (unverified)",
        "name": "Cardholder — Black",
        "category": "Accessories",
        "price": 90,
        "size": "One size",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-12-0.webp",
        "images": [
            "assets/pdx-12-0.webp",
            "assets/pdx-12-1.webp",
            "assets/pdx-12-2.webp",
            "assets/pdx-12-3.webp"
        ]
    },
    {
        "id": 13,
        "brand": "Brand unverified",
        "name": "Star Pendant Necklace",
        "category": "Accessories",
        "price": 80,
        "size": "One size",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-13-0.webp",
        "images": [
            "assets/pdx-13-0.webp",
            "assets/pdx-13-1.webp",
            "assets/pdx-13-2.webp"
        ]
    },
    {
        "id": 14,
        "brand": "Brand unverified",
        "name": "Camo Graphic Jersey",
        "category": "Jersey",
        "price": 120,
        "size": "L",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-14-0.webp",
        "images": [
            "assets/pdx-14-0.webp",
            "assets/pdx-14-1.webp"
        ]
    },
    {
        "id": 15,
        "brand": "Brand unverified",
        "name": "Against System Tee — White",
        "category": "T-shirt",
        "price": 85,
        "size": "M",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-15-0.webp",
        "images": [
            "assets/pdx-15-0.webp",
            "assets/pdx-15-1.webp"
        ]
    },
    {
        "id": 16,
        "brand": "Brand unverified",
        "name": "Against System Tee — Pink",
        "category": "T-shirt",
        "price": 85,
        "size": "L",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-16-0.webp",
        "images": [
            "assets/pdx-16-0.webp",
            "assets/pdx-16-1.webp"
        ]
    },
    {
        "id": 17,
        "brand": "Brand unverified",
        "name": "Against System Tee — Black",
        "category": "T-shirt",
        "price": 85,
        "size": "L",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-17-0.webp",
        "images": [
            "assets/pdx-17-0.webp",
            "assets/pdx-17-1.webp"
        ]
    },
    {
        "id": 18,
        "brand": "OPT",
        "name": "Logo Tee — Blue",
        "category": "T-shirt",
        "price": 90,
        "size": "L",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-18-0.webp",
        "images": [
            "assets/pdx-18-0.webp",
            "assets/pdx-18-1.webp"
        ]
    },
    {
        "id": 19,
        "brand": "MERTRA (unverified)",
        "name": "Scorpion Tee — White",
        "category": "T-shirt",
        "price": 110,
        "size": "M",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-19-0.webp",
        "images": [
            "assets/pdx-19-0.webp"
        ]
    },
    {
        "id": 20,
        "brand": "MERTRA (unverified)",
        "name": "Scorpion Graphic Tee — Blue",
        "category": "T-shirt",
        "price": 110,
        "size": "L",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-20-0.webp",
        "images": [
            "assets/pdx-20-0.webp"
        ]
    },
    {
        "id": 21,
        "brand": "MERTRA (unverified)",
        "name": "Spider Tee — Black",
        "category": "T-shirt",
        "price": 110,
        "size": "L",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-21-0.webp",
        "images": [
            "assets/pdx-21-0.webp"
        ]
    },
    {
        "id": 22,
        "brand": "MERTRA",
        "name": "Cold Reactive Puffer",
        "category": "Outerwear",
        "price": 650,
        "size": "L",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-22-0.webp",
        "images": [
            "assets/pdx-22-0.webp",
            "assets/pdx-22-1.webp",
            "assets/pdx-22-2.webp",
            "assets/pdx-22-3.webp"
        ]
    },
    {
        "id": 23,
        "brand": "MERTRA",
        "name": "Crocodile Scatter Jacket — Red",
        "category": "Outerwear",
        "price": 420,
        "size": "L",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-23-0.webp",
        "images": [
            "assets/pdx-23-0.webp",
            "assets/pdx-23-1.webp"
        ]
    },
    {
        "id": 24,
        "brand": "MERTRA",
        "name": "Crocodile Scatter Jacket — Green",
        "category": "Outerwear",
        "price": 420,
        "size": "L",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-24-0.webp",
        "images": [
            "assets/pdx-24-0.webp",
            "assets/pdx-24-1.webp"
        ]
    },
    {
        "id": 25,
        "brand": "Harshlove",
        "name": "Reversible Graphic Jacket",
        "category": "Outerwear",
        "price": 280,
        "size": "L",
        "condition": "9/10",
        "stock": 1,
        "image": "assets/pdx-25-0.webp",
        "images": [
            "assets/pdx-25-0.webp",
            "assets/pdx-25-1.webp",
            "assets/pdx-25-2.webp",
            "assets/pdx-25-3.webp"
        ]
    }
];
