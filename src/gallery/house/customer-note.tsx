import { CustomerNote } from "@/house/record/customer-note";

export default function CustomerNoteSample() {
  return (
    <div className="mx-auto w-full max-w-xl">
      <CustomerNote
        author="Marta Reyes"
        meta="Today, 08:42"
        text="Please leave the pallets at the side gate, the main entrance is closed for works until Friday. Ring me ten minutes before you arrive."
        highlights={["the side gate", "ten minutes before"]}
        action={{ label: "Add to the driver's sheet", appliedLabel: "On the driver's sheet" }}
      />
    </div>
  );
}
