import { useMemo, useState } from "react";
import AddProduct from "./AddProduct";
import DeleteProduct from "./DeleteProduct";

import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { AspectRatio } from "./ui/aspect-ratio";
import { Badge } from "./ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./ui/breadcrumb";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Checkbox, type CheckedState } from "./ui/checkbox";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "./ui/pagination";


const baseProducts = [
  {
    name: "Wireless Headphones",
    price: "$99",
    badge: "New",
  },
  {
    name: "Smart Watch",
    price: "$149",
    badge: "Sale",
  },
  {
    name: "Gaming Mouse",
    price: "$59",
    badge: "Limited",
  },
  {
    name: "Mechanical Keyboard",
    price: "$129",
    badge: "Bestseller",
  },
  {
    name: "Bluetooth Speaker",
    price: "$79",
    badge: "Featured",
  },
  {
    name: "Laptop Backpack",
    price: "$69",
    badge: "Popular",
  },
  {
    name: "USB-C Hub",
    price: "$39",
    badge: "New",
  },
];

// Generate 42 products
const products = Array.from({ length: 100 }, (_, index) => {
  const product = baseProducts[index % baseProducts.length];

  return {
    id: index + 1,
    name: `${product.name} ${index + 1}`,
    price: product.price,
    badge: product.badge,
    image: `https://picsum.photos/600/400?random=${index + 1}`,
  };
});

const PRODUCTS_PER_PAGE = 6;

const Product = () => {
  const [parentChecked, setParentChecked] =
    useState<CheckedState>("indeterminate");

  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(products.length / PRODUCTS_PER_PAGE);

  const currentProducts = useMemo(() => {
    const start = (currentPage - 1) * PRODUCTS_PER_PAGE;
    return products.slice(start, start + PRODUCTS_PER_PAGE);
  }, [currentPage]);

  const getVisiblePages = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    if (currentPage <= 3) {
      return [1, 2, 3, 4, "...", totalPages];
    }

    if (currentPage >= totalPages - 2) {
      return [
        1,
        "...",
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }

    return [
      1,
      "...",
      currentPage - 1,
      currentPage,
      currentPage + 1,
      "...",
      totalPages,
    ];
  };

  return (
    <section className="mx-auto max-w-7xl px-6 py-12 space-y-8">
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
          </BreadcrumbItem>

          <BreadcrumbSeparator />

          <BreadcrumbItem>
            <BreadcrumbLink href="/products">Products</BreadcrumbLink>
          </BreadcrumbItem>

          <BreadcrumbSeparator />

          <BreadcrumbItem>
            <BreadcrumbPage>All Products</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Alert */}
      <Alert variant="success" hideIcon>
        <AlertTitle>Products Loaded</AlertTitle>

        <AlertDescription>
          Browse our complete product catalog with client-side pagination.
        </AlertDescription>
      </Alert>

      {/* Heading */}
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">Our Products</h1>

        <p className="text-muted-foreground">
          Showing {currentProducts.length} of {products.length} products
        </p>
      </div>

      {/* Products */}
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {currentProducts.map((product) => (
          <Card
            key={product.id}
            className="overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
          >
            <AspectRatio ratio={16 / 9}>
              <img
                src={product.image}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </AspectRatio>

            <CardHeader>
              <CardTitle>{product.name}</CardTitle>

              <CardDescription>{product.price}</CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              <Badge variant="success">{product.badge}</Badge>

              <label className="flex items-center gap-3 text-sm font-medium">
                <Checkbox
                  checked={parentChecked}
                  onCheckedChange={setParentChecked}
                />

                <span>Select Product</span>
              </label>
            </CardContent>

            <CardFooter className="justify-between">
              <AddProduct />
              <DeleteProduct />
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              onClick={(e) => {
                e.preventDefault();

                if (currentPage > 1) {
                  setCurrentPage((page) => page - 1);
                }
              }}
              aria-disabled={currentPage === 1}
            />
          </PaginationItem>

          {getVisiblePages().map((page, index) =>
            page === "..." ? (
              <PaginationItem key={`ellipsis-${index}`}>
                <PaginationEllipsis />
              </PaginationItem>
            ) : (
              <PaginationItem key={page}>
                <PaginationLink
                  href="#"
                  isActive={page === currentPage}
                  onClick={(e) => {
                    e.preventDefault();
                    setCurrentPage(page as number);
                  }}
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            ),
          )}

          <PaginationItem>
            <PaginationNext
              href="#"
              onClick={(e) => {
                e.preventDefault();

                if (currentPage < totalPages) {
                  setCurrentPage((page) => page + 1);
                }
              }}
              aria-disabled={currentPage === totalPages}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </section>
  );
};

export default Product;
