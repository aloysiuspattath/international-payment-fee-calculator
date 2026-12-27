const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '../config.json');
const templatePath = path.join(__dirname, '../template.html');
const distPath = path.join(__dirname, '../dist');

if (!fs.existsSync(distPath)) {
    fs.mkdirSync(distPath);
}

// Copy assets
['styles.css', 'script.js', 'config.json', 'favicon.svg', 'robots.txt', 'llms.txt'].forEach(file => {
    fs.copyFileSync(path.join(__dirname, '..', file), path.join(distPath, file));
});

const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const template = fs.readFileSync(templatePath, 'utf8');

const countries = Object.keys(config.stripe);
const baseUrl = 'https://fees.techfliq.com'; // Custom domain

let sitemapUrls = [];

function generatePage(origin, dest, isIndex = false) {
    const originName = config.stripe[origin].name;
    const destName = config.stripe[dest].name;

    const title = isIndex
        ? "Stripe International Transaction Fee & Foreign Fee Calculator"
        : `Stripe & PayPal Fees: ${originName} to ${destName} | Exact Calculator`;

    const description = isIndex
        ? "Use our free credit card foreign transaction fee calculator to compare Stripe international transaction fees (up to 5.4% + $0.30) & PayPal when paying vendors."
        : `Calculate the exact Stripe and PayPal cross-border fees when charging customers in ${destName} from ${originName}. See hidden currency conversion costs.`;

    const h1 = isIndex
        ? "International Transaction & Foreign Fee Calculator"
        : `Fees: ${originName} to ${destName}`;

    const fileName = isIndex ? 'index.html' : `${origin.toLowerCase()}-to-${dest.toLowerCase()}.html`;
    const canonicalUrl = isIndex ? `${baseUrl}/` : `${baseUrl}/${fileName}`;

    // Schema Markup
    const webAppSchema = {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "name": title,
        "url": canonicalUrl,
        "description": description,
        "applicationCategory": "BusinessApplication",
        "operatingSystem": "All"
    };

    const faqSchema = isIndex ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
            {
                "@type": "Question",
                "name": "What are the fees for paying an international vendor by credit card through a payment platform?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Paying an international vendor by credit card through a payment platform typically combines a base processing fee (1.5%–3.99% on Stripe or 2.9%–4.99% on PayPal), an international card surcharge (0%–1.75%), a currency conversion fee (1%–2% on Stripe when currencies differ), and a small fixed fee per transaction. On a US Stripe account, a cross-border card payment with currency conversion totals 5.4% + $0.30 before any card-issuer foreign transaction fee."
                }
            },
            {
                "@type": "Question",
                "name": "What is the Stripe international transaction fee?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "For a standard US Stripe account, the international transaction fee stacks on top of the 2.9% + $0.30 domestic rate: +1.5% for international cards (4.4% + $0.30 total) and +1% if currency conversion is required (5.4% + $0.30 total). Rates differ by merchant country, such as 1.5% base + 1.5% international + 2% FX in the UK and EU."
                }
            },
            {
                "@type": "Question",
                "name": "How does a credit card foreign transaction fee calculator work?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Enter the transaction amount, select the merchant origin country, and choose the customer or vendor card country. The calculator adds the base processing rate, cross-border surcharge, currency conversion fee, and fixed fee for both Stripe and PayPal to display total fee percentages and exact net amount received."
                }
            }
        ]
    } : null;

    const schema = `
    <script type="application/ld+json">
    ${JSON.stringify(webAppSchema, null, 2)}
    </script>${faqSchema ? `
    <script type="application/ld+json">
    ${JSON.stringify(faqSchema, null, 2)}
    </script>` : ''}
    `;

    const featuredCorridors = [
        ['US', 'UK'], ['US', 'EU'], ['US', 'CA'], ['US', 'IN'],
        ['US', 'AU'], ['US', 'JP'], ['US', 'SG'], ['UK', 'US'],
        ['EU', 'US'], ['CA', 'US'], ['IN', 'US'], ['AU', 'US']
    ];
    const corridorLinksHtml = featuredCorridors
        .map(([from, to]) => `<a href="${from.toLowerCase()}-to-${to.toLowerCase()}.html" class="corridor-link">${config.stripe[from].name} to ${config.stripe[to].name} Fees</a>`)
        .join('\n            ');

    const stripeBreakdownRows = ['US', 'UK', 'EU', 'CA', 'IN', 'AU', 'JP', 'SG']
        .map(code => {
            const c = config.stripe[code];
            const totalWithFx = (c.basePercent + c.intlCardSurcharge + c.currencyConversionSurcharge).toFixed(2).replace(/\.?0+$/, '');
            const fixedFormatted = c.fixedFee > 0 ? `${c.currencySymbol}${c.fixedFee.toFixed(2)}` : 'None';
            return `<tr>
                    <td>${c.name} (${code})</td>
                    <td>${c.basePercent}%</td>
                    <td>${c.intlCardSurcharge}%</td>
                    <td>${c.currencyConversionSurcharge}%</td>
                    <td>${fixedFormatted}</td>
                    <td><strong>${totalWithFx}%${c.fixedFee > 0 ? ` + ${fixedFormatted}` : ''}</strong></td>
                </tr>`;
        })
        .join('\n                ');

    // Educational SEO Content
    const seoContent = isIndex ? `
    <section class="seo-content">
        <h2>What Are the Fees for Paying an International Vendor by Credit Card Through a Payment Platform?</h2>
        <p>When paying an international vendor by credit card through a payment platform like Stripe or PayPal, total costs usually range from <strong>3.5% to 5.4%+ per transaction</strong> plus a small fixed fee. Instead of one flat number, platforms stack up to four separate charges:</p>
        <ul class="seo-list">
            <li><strong>Base Processing Fee:</strong> The standard domestic card fee (for example, <strong>2.9% + $0.30</strong> on US Stripe or <strong>3.49% + $0.49</strong> on US PayPal).</li>
            <li><strong>International Card Surcharge:</strong> Added when the card and merchant account are in different countries (typically <strong>0.6%–1.75%</strong> on Stripe and <strong>1.29%–1.5%</strong> on PayPal).</li>
            <li><strong>Currency Conversion Fee (FX):</strong> Applied when converting between currencies (typically <strong>1%</strong> on US Stripe and <strong>2%</strong> on most non-US Stripe regions).</li>
            <li><strong>Fixed Per-Transaction Fee:</strong> A small flat charge in the settlement currency (e.g., $0.30, £0.20, €0.25).</li>
        </ul>
        <p>Keep in mind that your credit card issuer may also charge a separate foreign transaction fee (commonly 0%–3%) if the vendor bills you in a foreign currency.</p>

        <h2>Credit Card Foreign Transaction Fee Calculator: Stripe vs. PayPal</h2>
        <p>Use the calculator above as a live <strong>credit card foreign transaction fee calculator</strong> for cross-border B2B and vendor payments. Enter the invoice amount, select the account origin country, and choose the card country to instantly compare total fees and net received between Stripe and PayPal.</p>
        <p>On a US-to-international card payment, Stripe's itemized structure totals <strong>4.4% + $0.30</strong> without currency conversion and <strong>5.4% + $0.30</strong> with currency conversion. PayPal's US cross-border card pricing starts at <strong>4.99% + $0.49</strong> (3.49% base + 1.5% international surcharge) before any applicable exchange-rate spread. Always check both sides of the corridor before choosing a platform.</p>

        <h2>Stripe International Transaction Fee Breakdown by Country</h2>
        <p>The <strong>Stripe international transaction fee</strong> varies significantly by merchant country. Below are standard public rates pulled from our live rate config:</p>
        <div class="table-wrapper">
            <table class="seo-table">
                <thead>
                    <tr>
                        <th>Merchant Country</th>
                        <th>Base Fee</th>
                        <th>Intl Card</th>
                        <th>FX Conv.</th>
                        <th>Fixed Fee</th>
                        <th>Total w/ FX</th>
                    </tr>
                </thead>
                <tbody>
                ${stripeBreakdownRows}
                </tbody>
            </table>
        </div>

        <h2>Popular International Payment Fee Corridors</h2>
        <p>Jump directly to a pre-configured corridor calculator to inspect exact Stripe and PayPal cross-border fees:</p>
        <div class="corridor-links">
            ${corridorLinksHtml}
        </div>
    </section>
    ` : `
    <section class="seo-content">
        <h2>Understanding Cross-Border Fees from ${originName} to ${destName}</h2>
        <p>When processing international payments between ${originName} and ${destName}, businesses often overlook hidden costs. Both Stripe and PayPal charge a base domestic fee, but international transactions trigger additional surcharges.</p>

        <h3>The Hidden Cost of Cross-Border Payments</h3>
        <p>If your business is located in ${originName} and you charge a customer's card issued in ${destName}, you typically face an <strong>International Card Surcharge</strong>. Furthermore, if the transaction requires currency conversion, a <strong>Currency Conversion Surcharge</strong> is applied. Our calculator breaks down these exact percentages so you know your true net profit.</p>

        <h3>Stripe vs. PayPal for Global B2B</h3>
        <p>While Stripe often separates the international card fee and currency conversion fee, PayPal often bundles them into a higher flat percentage or applies differing fixed fees based on the specific corridor. Always compare the <strong>Net Received</strong> amount to determine the most cost-effective gateway for your ${destName} customers.</p>
    </section>
    `;

    const dropdownScript = `
    <script>
        window.INITIAL_ORIGIN = '${origin}';
        window.INITIAL_DEST = '${dest}';
    </script>
    `;

    let html = template
        .replace('{{TITLE}}', title)
        .replace('{{DESCRIPTION}}', description)
        .replace('{{CANONICAL_URL}}', canonicalUrl)
        .replace('{{SCHEMA}}', schema)
        .replace('{{H1}}', h1)
        .replace('{{SEO_CONTENT}}', seoContent)
        .replace('{{DROPDOWN_SCRIPT}}', dropdownScript);

    fs.writeFileSync(path.join(distPath, fileName), html);
    
    sitemapUrls.push(`
  <url>
    <loc>${canonicalUrl}</loc>
    <changefreq>weekly</changefreq>
  </url>`);
}

// Generate all permutations
countries.forEach(origin => {
    countries.forEach(dest => {
        generatePage(origin, dest, false);
    });
});

// Generate main index page (defaulting to US to UK)
generatePage('US', 'UK', true);

// Generate Sitemap
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.join('')}
</urlset>`;

fs.writeFileSync(path.join(distPath, 'sitemap.xml'), sitemap);

console.log(`Successfully generated ${countries.length * countries.length + 1} pages and sitemap.xml in dist/`);
