const fs = require("fs");
const path = require("path");

const {
  CedarInlineAuthorizationEngine,
  ExpressAuthorizationMiddleware
} = require("@cedar-policy/authorization-for-expressjs");

// Policy and schema file paths
const policyPath = path.join(
  __dirname,
  "../policies/fogguard.cedar"
);

const schemaPath = path.join(
  __dirname,
  "../policies/fogguard.cedarschema.json"
);

// Check policy and schema files
if (!fs.existsSync(policyPath)) {
  throw new Error("Cedar policy file not found: " + policyPath);
}

if (!fs.existsSync(schemaPath)) {
  throw new Error("Cedar schema file not found: " + schemaPath);
}

// Read policy and schema
const policyText = fs.readFileSync(policyPath, "utf8");
const schemaText = fs.readFileSync(schemaPath, "utf8");

// Cedar schema configuration
const cedarSchema = {
  type: "jsonString",
  schema: schemaText
};

// Initialize Cedar authorization engine
const cedarEngine = new CedarInlineAuthorizationEngine({
  staticPolicies: policyText,
  schema: cedarSchema,
  validateRequest: true
});

// Initialize Express Cedar authorization middleware
const cedarAuthorization = new ExpressAuthorizationMiddleware({
  schema: cedarSchema,

  authorizationEngine: cedarEngine,

  principalConfiguration: {
    type: "custom",

    getPrincipalEntity: async (req) => {
      if (
        !req.user ||
        !req.user.id ||
        !req.user.role
      ) {
        throw new Error(
          "Authenticated user information is missing"
        );
      }

      return {
        uid: {
          type: "Fogguard::User",
          id: String(req.user.id)
        },

        attrs: {
          role: String(req.user.role)
        },

        parents: []
      };
    }
  }
});

// Export Cedar configuration
module.exports = {
  cedarAuthorization,
  cedarEngine
};