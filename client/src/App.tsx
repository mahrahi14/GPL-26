import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { SiteShell } from "./components/SiteShell";
import Home from "./pages/Home";
import Application from "./pages/Application";
import ApplicationStatus from "./pages/ApplicationStatus";
import Admin from "./pages/Admin";
import { About, Contact, Fixtures, Gallery, News, Players, PointsTable, Results, Rules, Sponsors, Teams } from "./pages/InfoPages";

function Router() {
  return <SiteShell><Switch><Route path="/" component={Home} /><Route path="/about" component={About} /><Route path="/application/status" component={ApplicationStatus} /><Route path="/application" component={Application} /><Route path="/teams" component={Teams} /><Route path="/players" component={Players} /><Route path="/fixtures" component={Fixtures} /><Route path="/results" component={Results} /><Route path="/points-table" component={PointsTable} /><Route path="/news" component={News} /><Route path="/gallery" component={Gallery} /><Route path="/rules" component={Rules} /><Route path="/sponsors" component={Sponsors} /><Route path="/contact" component={Contact} /><Route path="/admin" component={Admin} /><Route path="/404" component={NotFound} /><Route component={NotFound} /></Switch></SiteShell>;
}

export default function App() {
  return <ErrorBoundary><ThemeProvider defaultTheme="light"><TooltipProvider><Toaster /><Router /></TooltipProvider></ThemeProvider></ErrorBoundary>;
}
