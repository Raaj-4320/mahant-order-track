require("tsx/cjs");

const { runPaymentDomainTests } = require("../tests/payment-domain.test.ts");

runPaymentDomainTests();
console.log("domain tests passed");
