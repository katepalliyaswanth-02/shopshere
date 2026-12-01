import Header from "@/components/layout/Header";
import ProductGrid from "@/components/products/ProductGrid";

export default function HomePage() {
  return (
    <>
      {/* Website header */}
      <Header />

      <main className="min-h-screen bg-gray-50">

        {/* Hero section */}
        <section
          id="home"
          className="bg-gradient-to-r from-indigo-700 to-purple-600 px-6 py-24 text-center text-white"
        >
          <h1 className="text-4xl font-extrabold md:text-6xl">
            Welcome to ShopSphere
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-indigo-100">
            Discover amazing products, exciting collections,
            and a modern shopping experience.
          </p>

          <a
            href="#products"
            className="mt-8 inline-block rounded-lg bg-white px-8 py-3 font-semibold text-indigo-700 transition hover:bg-indigo-100"
          >
            Explore Products
          </a>
        </section>

        {/* Featured products */}
        <ProductGrid />

      </main>

      {/* Website footer */}
      <footer className="bg-gray-900 px-6 py-6 text-center text-sm text-gray-300">
        <p>
          &copy; 2026 ShopSphere. Full Stack E-Commerce Project.
        </p>
      </footer>
    </>
  );
}

