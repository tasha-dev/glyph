import { MainLayoutProps } from "@/type/component";
import { ScrollArea } from "@/component/ui/scroll-area";
import Footer from "@/component/footer";
import { cn } from "cn";

export default function MainLayout({
  children,
  className,
  disabled = false,
}: MainLayoutProps) {
  return (
    <section
      className={cn(
        "h-dvh overflow-hidden flex flex-col bg-background",
        className,
      )}
    >
      <ScrollArea
        className={"h-full pt-12 pb-8 px-8 overflow-hidden outline-none"}
      >
        <main className="max-w-xl flex flex-col gap-5 mx-auto outline-none">
          {children}
        </main>
      </ScrollArea>
      <Footer disabled={disabled} />
    </section>
  );
}
