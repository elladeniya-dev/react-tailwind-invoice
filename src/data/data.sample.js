export const invoiceData = {
  invoiceNumber: "INV-2026-001",
  issueDate: "June 17, 2026",
  dueDate: "July 01, 2026",
  developer: {
    name: "John Doe",
    role: "Full-Stack Developer",
    email: "john.doe@example.com",
    phone: "+1 (555) 123-4567",
    location: "San Francisco, CA"
  },
  client: {
    name: "Acme Corporation",
    contact: "Jane Smith",
    email: "billing@acmecorp.example.com",
    address: "123 Business Rd, Suite 100\nTech City, CA 94000"
  },
  items: [
    { 
      title: "Custom Web Application Development",
      features: [
        "UI/UX Design & Frontend Development: Custom-built, responsive layout using modern frameworks (React & Tailwind CSS).",
        "Component Implementation: Developed interactive sections including Hero Banner, Dashboard, and Data Grid.",
        "Performance & SEO Optimization: Implemented Core Web Vitals optimizations and lazy loading strategies."
      ],
      qty: 1, 
      rate: 15000 
    },
    {
      title: "Domain & Server Hosting",
      description: "Annual domain registration and premium cloud server hosting fees.",
      qtyLabel: "-",
      rateLabel: "-",
      amountLabel: "PAID"
    },
    {
      title: "Website Maintenance & Support",
      description: "Ongoing technical support, bug fixes, and maintenance.",
      qtyLabel: "-",
      rateLabel: "-",
      amountLabel: "FREE"
    }
  ],
  taxRate: 0.05,
  payment: {
    bankName: "Global Tech Bank",
    accountName: "John Doe Consulting",
    accountNo: "1234567890"
  }
};
