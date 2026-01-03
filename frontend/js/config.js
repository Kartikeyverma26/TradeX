/**

 * TradeX configuration

 * Optional: create config.local.js with window.TRADEX_CONFIG_LOCAL = { ... };

 */

const TRADEX_CONFIG = {
    API_BASE: `http://${window.location.hostname || 'localhost'}:8080/api`,
    GOOGLE_CLIENT_ID: '550391603090-8avual9fob9uadbd7aljn8pdedp7g9pv.apps.googleusercontent.com',
};



if (typeof window !== 'undefined' && (window.TRADEX_CONFIG_LOCAL || window.EXPORTNEST_CONFIG_LOCAL)) {

    Object.assign(TRADEX_CONFIG, (window.TRADEX_CONFIG_LOCAL || window.EXPORTNEST_CONFIG_LOCAL));

}

