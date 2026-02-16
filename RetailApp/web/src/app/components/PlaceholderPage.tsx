import { LayoutDashboard, Users, BarChart3, Settings } from "lucide-react";

const icons = {
  Dashboard: LayoutDashboard,
  Customers: Users,
  Analytics: BarChart3,
  Settings: Settings,
};

export default function PlaceholderPage({ title }: { title: keyof typeof icons }) {
  const Icon = icons[title];
  return (
    <div className="flex flex-col items-center justify-center h-full text-gray-400">
      <Icon className="w-16 h-16 mb-4" />
      <h2 className="text-2xl font-semibold text-gray-700">{title}</h2>
      <p className="mt-2 text-gray-500">This page is coming soon.</p>
    </div>
  );
}
