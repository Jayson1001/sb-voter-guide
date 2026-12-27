import TownsLayout from "./towns/layout";
import TownsIndex from "./towns/page";

export { metadata } from "./towns/page";

export default function Home() {
  return (
    <TownsLayout>
      <TownsIndex />
    </TownsLayout>
  );
}
