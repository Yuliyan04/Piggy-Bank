const COUNTRIES = [
    { name: 'Afghanistan',           code: 'AF' },
    { name: 'Albania',               code: 'AL' },
    { name: 'Algeria',               code: 'DZ' },
    { name: 'Andorra',               code: 'AD' },
    { name: 'Angola',                code: 'AO' },
    { name: 'Argentina',             code: 'AR' },
    { name: 'Armenia',               code: 'AM' },
    { name: 'Australia',             code: 'AU' },
    { name: 'Austria',               code: 'AT' },
    { name: 'Azerbaijan',            code: 'AZ' },
    { name: 'Bahrain',               code: 'BH' },
    { name: 'Bangladesh',            code: 'BD' },
    { name: 'Belarus',               code: 'BY' },
    { name: 'Belgium',               code: 'BE' },
    { name: 'Bolivia',               code: 'BO' },
    { name: 'Bosnia and Herzegovina',code: 'BA' },
    { name: 'Brazil',                code: 'BR' },
    { name: 'Bulgaria',              code: 'BG' },
    { name: 'Cambodia',              code: 'KH' },
    { name: 'Canada',                code: 'CA' },
    { name: 'Chile',                 code: 'CL' },
    { name: 'China',                 code: 'CN' },
    { name: 'Colombia',              code: 'CO' },
    { name: 'Croatia',               code: 'HR' },
    { name: 'Cuba',                  code: 'CU' },
    { name: 'Cyprus',                code: 'CY' },
    { name: 'Czech Republic',        code: 'CZ' },
    { name: 'Denmark',               code: 'DK' },
    { name: 'Ecuador',               code: 'EC' },
    { name: 'Egypt',                 code: 'EG' },
    { name: 'Estonia',               code: 'EE' },
    { name: 'Ethiopia',              code: 'ET' },
    { name: 'Finland',               code: 'FI' },
    { name: 'France',                code: 'FR' },
    { name: 'Georgia',               code: 'GE' },
    { name: 'Germany',               code: 'DE' },
    { name: 'Ghana',                 code: 'GH' },
    { name: 'Greece',                code: 'GR' },
    { name: 'Hungary',               code: 'HU' },
    { name: 'Iceland',               code: 'IS' },
    { name: 'India',                 code: 'IN' },
    { name: 'Indonesia',             code: 'ID' },
    { name: 'Iran',                  code: 'IR' },
    { name: 'Iraq',                  code: 'IQ' },
    { name: 'Ireland',               code: 'IE' },
    { name: 'Israel',                code: 'IL' },
    { name: 'Italy',                 code: 'IT' },
    { name: 'Japan',                 code: 'JP' },
    { name: 'Jordan',                code: 'JO' },
    { name: 'Kazakhstan',            code: 'KZ' },
    { name: 'Kenya',                 code: 'KE' },
    { name: 'Kosovo',                code: 'XK' },
    { name: 'Kuwait',                code: 'KW' },
    { name: 'Latvia',                code: 'LV' },
    { name: 'Lebanon',               code: 'LB' },
    { name: 'Libya',                 code: 'LY' },
    { name: 'Liechtenstein',         code: 'LI' },
    { name: 'Lithuania',             code: 'LT' },
    { name: 'Luxembourg',            code: 'LU' },
    { name: 'Malta',                 code: 'MT' },
    { name: 'Mexico',                code: 'MX' },
    { name: 'Moldova',               code: 'MD' },
    { name: 'Monaco',                code: 'MC' },
    { name: 'Mongolia',              code: 'MN' },
    { name: 'Montenegro',            code: 'ME' },
    { name: 'Morocco',               code: 'MA' },
    { name: 'Netherlands',           code: 'NL' },
    { name: 'New Zealand',           code: 'NZ' },
    { name: 'Nigeria',               code: 'NG' },
    { name: 'North Korea',           code: 'KP' },
    { name: 'North Macedonia',       code: 'MK' },
    { name: 'Norway',                code: 'NO' },
    { name: 'Ottoman Empire',        code: 'TR' },
    { name: 'Pakistan',              code: 'PK' },
    { name: 'Palestine',             code: 'PS' },
    { name: 'Peru',                  code: 'PE' },
    { name: 'Philippines',           code: 'PH' },
    { name: 'Poland',                code: 'PL' },
    { name: 'Portugal',              code: 'PT' },
    { name: 'Qatar',                 code: 'QA' },
    { name: 'Romania',               code: 'RO' },
    { name: 'Russia',                code: 'RU' },
    { name: 'San Marino',            code: 'SM' },
    { name: 'Saudi Arabia',          code: 'SA' },
    { name: 'Serbia',                code: 'RS' },
    { name: 'Singapore',             code: 'SG' },
    { name: 'Slovakia',              code: 'SK' },
    { name: 'Slovenia',              code: 'SI' },
    { name: 'South Africa',          code: 'ZA' },
    { name: 'South Korea',           code: 'KR' },
    { name: 'Spain',                 code: 'ES' },
    { name: 'Sweden',                code: 'SE' },
    { name: 'Switzerland',           code: 'CH' },
    { name: 'Syria',                 code: 'SY' },
    { name: 'Taiwan',                code: 'TW' },
    { name: 'Thailand',              code: 'TH' },
    { name: 'Tunisia',               code: 'TN' },
    { name: 'Turkey',                code: 'TR' },
    { name: 'Ukraine',               code: 'UA' },
    { name: 'United Arab Emirates',  code: 'AE' },
    { name: 'United Kingdom',        code: 'GB' },
    { name: 'United States',         code: 'US' },
    { name: 'Uruguay',               code: 'UY' },
    { name: 'Vatican City',          code: 'VA' },
    { name: 'Venezuela',             code: 'VE' },
    { name: 'Vietnam',               code: 'VN' },
    { name: 'Yemen',                 code: 'YE' },
];

function setupCountryPicker() {
    const input    = document.getElementById('coin-country');
    const codeInput = document.getElementById('coin-code');
    const dropdown = document.getElementById('country-dropdown');
    if (!input || !dropdown) return;

    let highlighted = -1;

    function render(query) {
        const q = query.trim().toLowerCase();
        const matches = q
            ? COUNTRIES.filter(c =>
                c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
              )
            : COUNTRIES;

        if (!matches.length) {
            dropdown.classList.add('hidden');
            return;
        }

        highlighted = -1;
        dropdown.innerHTML = matches.map((c, i) =>
            `<li data-name="${escapeHtml(c.name)}" data-code="${c.code}">
                ${escapeHtml(c.name)}
                <span class="country-dropdown-code">${c.code}</span>
             </li>`
        ).join('');
        dropdown.classList.remove('hidden');

        dropdown.querySelectorAll('li').forEach(li => {
            li.addEventListener('mousedown', e => {
                e.preventDefault();
                select(li.dataset.name, li.dataset.code);
            });
        });
    }

    function select(name, code) {
        input.value = name;
        if (codeInput && !codeInput.value) codeInput.value = code;
        dropdown.classList.add('hidden');
    }

    input.addEventListener('focus', () => render(input.value));
    input.addEventListener('input', () => render(input.value));

    input.addEventListener('keydown', e => {
        const items = dropdown.querySelectorAll('li');
        if (!items.length) return;
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            highlighted = Math.min(highlighted + 1, items.length - 1);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            highlighted = Math.max(highlighted - 1, 0);
        } else if (e.key === 'Enter' && highlighted >= 0) {
            e.preventDefault();
            const li = items[highlighted];
            select(li.dataset.name, li.dataset.code);
            return;
        } else if (e.key === 'Escape') {
            dropdown.classList.add('hidden');
            return;
        }
        items.forEach((li, i) => li.classList.toggle('highlighted', i === highlighted));
        if (highlighted >= 0) items[highlighted].scrollIntoView({ block: 'nearest' });
    });

    document.addEventListener('click', e => {
        if (!input.closest('.country-picker').contains(e.target)) {
            dropdown.classList.add('hidden');
        }
    }, { capture: true });
}
