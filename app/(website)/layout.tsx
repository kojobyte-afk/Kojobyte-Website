import { Header } from "@/components/navigation/header";
import { Footer } from "@/components/layout/footer";
import { getMainNav } from "@/lib/data/navigation";

export default async function WebsiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header {...await getMainNav()} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
