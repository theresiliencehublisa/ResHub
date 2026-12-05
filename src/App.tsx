/** Shelter & Strength app shell: a focused, accessible public landing experience with a light warm theme. */
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Disclaimer from "./pages/Disclaimer";
import Home from "./pages/Home";
import Kindness from "./pages/Kindness";
import KindnessModeration from "./pages/KindnessModeration";
import Links from "./pages/Links";
import NotFound from "./pages/NotFound";
import Privacy from "./pages/Privacy";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/kindness" component={Kindness} />
      <Route path="/kindness/moderate" component={KindnessModeration} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/disclaimer" component={Disclaimer} />
      <Route path="/links" component={Links} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
