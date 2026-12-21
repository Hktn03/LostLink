export default function Footer() {
  return (
    <footer className="bg-navy py-9 text-center text-sm text-blue-100">
      <div className="container-page flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:text-left">
        <div>
          <p className="mb-1 text-2xl font-bold tracking-tight text-white">LostLink</p>
          <p>Helping students reconnect with their belongings.</p>
        </div>
        <div className="space-y-1 md:text-right">
          <p>International University of Sarajevo</p>
          <p>CS412 Web Application Development</p>
        </div>
      </div>
    </footer>
  );
}
