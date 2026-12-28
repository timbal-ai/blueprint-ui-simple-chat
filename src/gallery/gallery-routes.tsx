import { Navigate, Route, Routes } from "react-router-dom";

import HousePiecePage from "@/gallery/house-piece-page";
import HouseShelfPage from "@/gallery/house-shelf-page";
import LibraryPage from "@/gallery/library-page";
import PiecePage from "@/gallery/piece-page";
import BriefScreen from "@/gallery/screens/brief-screen";
import FleetScreen, { PeopleScreen } from "@/gallery/screens/fleet-screen";
import JobsScreen, { JobsScreenWithFigures, JobsScreenWithHeaderFigures } from "@/gallery/screens/jobs-screen";
import MachineEditorScreen from "@/gallery/screens/machine-editor-screen";
import MachineScreen from "@/gallery/screens/machine-screen";
import PersonScreen from "@/gallery/screens/person-screen";
import { PersonEditScreen, PersonPayslipScreen, PaperScreen } from "@/gallery/screens/record-actions";
import ProjectsScreen from "@/gallery/screens/projects-screen";
import OrdersScreen from "@/gallery/screens/orders-screen";
import QuoteScreen from "@/gallery/screens/quote-screen";
import VisitReportScreen from "@/gallery/screens/visit-report-screen";
import ApprovalsScreen from "@/gallery/screens/approvals-screen";
import CoverScreen from "@/gallery/screens/cover-screen";
import JobScreen from "@/gallery/screens/job-screen";
import JoinerScreen from "@/gallery/screens/joiner-screen";
import JoinersScreen from "@/gallery/screens/joiners-screen";
import PayrollScreen from "@/gallery/screens/payroll-screen";
import PayslipScreen from "@/gallery/screens/payslip-screen";
import PurchaseScreen from "@/gallery/screens/purchase-screen";
import RenewalScreen from "@/gallery/screens/renewal-screen";
import SalesScreen from "@/gallery/screens/sales-screen";
import DealScreen, { NewDealScreen } from "@/gallery/screens/deal-screen";
import ContactsScreen, { ContactScreen } from "@/gallery/screens/contacts-screen";
import ShiftScreen from "@/gallery/screens/shift-screen";
import VisitScreen from "@/gallery/screens/visit-screen";
import TechnicianScreen from "@/gallery/screens/technician-screen";
import VisitsScreen from "@/gallery/screens/visits-screen";
import ClaimsStart from "@/gallery/starts/claims-start";
import ClinicStart from "@/gallery/starts/clinic-start";
import GlassStart from "@/gallery/starts/glass-start";
import HotelStart from "@/gallery/starts/hotel-start";
import PayablesStart from "@/gallery/starts/payables-start";
import RentalStart from "@/gallery/starts/rental-start";
import StudioStart from "@/gallery/starts/studio-start";
import TablesStart from "@/gallery/starts/tables-start";
import WeddingStart from "@/gallery/starts/wedding-start";

/**
 * The library running, under `/gallery`: the house's own blocks
 * and pieces, and the base components, each loaded on its own. Mounted only in a showcase build.
 */
export default function GalleryRoutes() {
  return (
    <Routes>
      <Route index element={<Navigate to="/gallery/house" replace />} />
      <Route path="house" element={<HouseShelfPage />} />
      <Route path="house/:slug" element={<HousePiecePage />} />
      <Route path="starts/rental" element={<RentalStart />} />
      <Route path="starts/hotel" element={<HotelStart />} />
      <Route path="starts/studio" element={<StudioStart />} />
      <Route path="starts/clinic" element={<ClinicStart />} />
      <Route path="starts/payables" element={<PayablesStart />} />
      <Route path="starts/glass" element={<GlassStart />} />
      <Route path="starts/tables" element={<TablesStart />} />
      <Route path="starts/wedding" element={<WeddingStart />} />
      <Route path="starts/claims" element={<ClaimsStart />} />
      <Route path="screens/sales" element={<SalesScreen />} />
      <Route path="screens/sales/new" element={<NewDealScreen />} />
      <Route path="screens/sales/OP-584" element={<DealScreen />} />
      <Route path="screens/sales/:id" element={<DealScreen />} />
      <Route path="screens/contacts" element={<ContactsScreen />} />
      <Route path="screens/contacts/tidehouse" element={<ContactScreen />} />
      <Route path="screens/contacts/:id" element={<ContactScreen />} />
      <Route path="screens/jobs" element={<JobsScreen />} />
      <Route path="screens/jobs/figures" element={<JobsScreenWithFigures />} />
      <Route path="screens/jobs/header-figures" element={<JobsScreenWithHeaderFigures />} />
      <Route path="screens/visits" element={<VisitsScreen />} />
      <Route path="screens/jobs/figures/:id" element={<JobScreen />} />
      <Route path="screens/jobs/:id" element={<JobScreen />} />
      <Route path="screens/approvals/PO-2291" element={<PurchaseScreen />} />
      <Route path="screens/payroll/s-2" element={<PayslipScreen />} />
      <Route path="screens/joiners/j2" element={<JoinerScreen />} />
      <Route path="screens/jobs/job-1" element={<JobScreen />} />
      <Route path="screens/visits/visit-1-1" element={<VisitScreen />} />
      <Route path="screens/cover" element={<CoverScreen />} />
      <Route path="screens/cover/:id" element={<ShiftScreen />} />
      <Route path="screens/approvals" element={<ApprovalsScreen />} />
      <Route path="screens/approvals/:id" element={<PurchaseScreen />} />
      <Route path="screens/technician" element={<TechnicianScreen />} />
      <Route path="screens/technician/documents/:id/renew" element={<RenewalScreen />} />
      <Route path="screens/payroll" element={<PayrollScreen />} />
      <Route path="screens/payroll/:id" element={<PayslipScreen />} />
      <Route path="screens/joiners" element={<JoinersScreen />} />
      <Route path="screens/joiners/:id" element={<JoinerScreen />} />
      <Route path="screens/visits/:id" element={<VisitScreen />} />
      <Route path="screens/visit-hours" element={<VisitReportScreen />} />
      <Route path="screens/fleet" element={<FleetScreen />} />
      <Route path="screens/fleet/:id" element={<MachineScreen />} />
      {/* The three record examples at fixed addresses too, so the route check loads them. */}
      <Route path="screens/fleet/th-07" element={<MachineScreen />} />
      <Route path="screens/fleet/ex-12/edit" element={<MachineEditorScreen />} />
      <Route path="screens/people/p-014" element={<PersonScreen />} />
      <Route path="screens/fleet/:id/edit" element={<MachineEditorScreen />} />
      <Route path="screens/people" element={<PeopleScreen />} />
      <Route path="screens/people/:id" element={<PersonScreen />} />
      <Route path="screens/people/:id/payslips/:month" element={<PersonPayslipScreen />} />
      <Route path="screens/people/:id/contact/edit" element={<PersonEditScreen section="contact" />} />
      <Route path="screens/people/:id/notes/edit" element={<PersonEditScreen section="notes" />} />
      <Route path="screens/people/:id/certificates/:certificateId" element={<PersonEditScreen section="certificate" />} />
      <Route path="screens/people/:id/documents/new" element={<PaperScreen source="people" />} />
      <Route path="screens/fleet/:id/papers/new" element={<PaperScreen source="fleet" />} />
      <Route path="screens/orders" element={<OrdersScreen />} />
      <Route path="screens/quote" element={<QuoteScreen />} />
      <Route path="screens/projects" element={<ProjectsScreen />} />
      <Route path="screens/brief" element={<BriefScreen />} />
      <Route path="components" element={<LibraryPage />} />
      <Route path="components/:slug" element={<PiecePage />} />
    </Routes>
  );
}
