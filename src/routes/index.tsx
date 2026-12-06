import { createFileRoute } from "@tanstack/react-router";
import { ElectionApp } from "@/components/election/ElectionApp";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <ElectionApp />;
}
