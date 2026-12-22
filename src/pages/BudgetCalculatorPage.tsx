import { Helmet } from "react-helmet-async";
import PageLayout from "@/components/layout/PageLayout";
import BudgetCalculator from "@/components/calculator/BudgetCalculator";
import { CALCULATOR_PATH } from "@/data/calculatorConfig";
import { absUrl, breadcrumbSchema, OG_IMAGE } from "@/lib/site";

const TITLE = "Calculateur de budget publicitaire gratuit | Les Gens du Marketing";
const DESCRIPTION =
  "Calculez gratuitement le budget publicitaire Facebook et Instagram à prévoir pour gagner de nouveaux clients. Quelques questions simples, résultat en 2 minutes.";

const BudgetCalculatorPage = () => (
  <PageLayout>
    <Helmet>
      <title>{TITLE}</title>
      <meta name="description" content={DESCRIPTION} />
      <link rel="canonical" href={absUrl(CALCULATOR_PATH)} />
      <meta property="og:title" content={TITLE} />
      <meta property="og:description" content={DESCRIPTION} />
      <meta property="og:url" content={absUrl(CALCULATOR_PATH)} />
      <meta property="og:image" content={OG_IMAGE} />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: "Calculateur de budget publicitaire",
        url: absUrl(CALCULATOR_PATH),
        description: DESCRIPTION,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        inLanguage: "fr",
        offers: { "@type": "Offer", price: "0", priceCurrency: "XOF" },
        provider: { "@type": "Organization", name: "Les Gens du Marketing", url: absUrl("/") },
      })}</script>
      <script type="application/ld+json">{JSON.stringify(breadcrumbSchema([
        { name: "Accueil", path: "/" },
        { name: "Calculateur de budget publicitaire" },
      ]))}</script>
    </Helmet>

    <section className="section-charcoal">
      <div className="mx-auto w-full max-w-2xl px-4 pb-14 pt-28 md:pb-20 md:pt-36">
        <BudgetCalculator />
      </div>
    </section>
  </PageLayout>
);

export default BudgetCalculatorPage;
