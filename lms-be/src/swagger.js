// import swaggerJsdoc from "swagger-jsdoc";

// const options = {
//     definition: {
//         openapi: "3.0.0",

//         info: {
//             title: "LeaveManager API Documentation",
//             version: "1.0.0",
//             description: "API documentation for the LeaveManager Leave Management System"
//         },

//         servers: [
//             {
//                 url: "http://localhost:4000",
//                 description: "Local development server"
//             }
//         ],

//         components: {
//         securitySchemes: {
//             bearerAuth: {
//                 type: "http",
//                 scheme: "bearer",
//                 bearerFormat: "JWT"
//             }
//         }
//     },

//       security: [
//         {
//             bearerAuth: []
//         }
//     ]
// },
    

//     apis: ["./src/routes/*.js"]
    
// };

// const swaggerSpec = swaggerJsdoc(options);

// export default swaggerSpec;



import swaggerJsdoc from "swagger-jsdoc";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const options = {
    definition: {
        openapi: "3.0.0",

        info: {
            title: "LeaveManager API Documentation",
            version: "1.0.0",
            description: "API documentation for the LeaveManager Leave Management System"
        },

        servers: [
            {
                url: "http://localhost:4000",
                description: "Local development server"
            }
        ],

        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            }
        },

        security: [
            {
                bearerAuth: []
            }
        ]
    },

    // Scan all route files inside src/routes
    apis: [path.join(__dirname, "routes", "*.js")]
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
