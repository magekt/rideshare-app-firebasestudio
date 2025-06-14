
// This page was specific to the Digital Dharma application and is not part of the RideShare app.
// Providing a minimal component to prevent build/runtime errors if this route is accessed.
export default function SessionPage() {
  return (
    <div className="container mx-auto flex flex-col items-center justify-center h-full p-4 md:p-8">
      <h1 className="text-2xl font-semibold">Page Not Found</h1>
      <p className="text-muted-foreground">This page is not part of the RideShare application.</p>
    </div>
  );
}
