import Deck from './_landing/Deck';
import Demo from './_landing/Demo';
import Faq from './_landing/Faq';
import Finale from './_landing/Finale';
import Hero from './_landing/Hero';
import Planet from './_landing/Planet';
import Plans from './_landing/Plans';
import { getSession } from './lib/session';

export default async function Home() {
  const { user } = await getSession();
  return (
    <main className="overflow-hidden text-[17px]">
      <Hero signedIn={!!user} />
      <Demo />
      <Planet />
      <Deck />
      <Plans />
      <Faq />
      <Finale />
    </main>
  );
}
