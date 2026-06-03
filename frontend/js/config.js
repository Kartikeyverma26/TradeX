/**

 * ExportNest configuration

 * Optional: create config.local.js with window.EXPORTNEST_CONFIG_LOCAL = { ... };

 */

const EXPORTNEST_CONFIG = {

    /** Admin portal credentials (demo — change in production) */

    ADMIN: {

        email: 'admin@exportnest.com',

        password: 'Admin@123',

    },

};



if (typeof window !== 'undefined' && window.EXPORTNEST_CONFIG_LOCAL) {

    Object.assign(EXPORTNEST_CONFIG, window.EXPORTNEST_CONFIG_LOCAL);

}

