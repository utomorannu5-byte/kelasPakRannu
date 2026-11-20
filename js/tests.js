// js/tests.js
// ============================================================
// UNIT TESTS untuk fungsi-fungsi kritis
// Run tests: Logger.info("Running tests..."); Tests.runAllTests();
// ============================================================

window.Tests = {
  results: [],
  passed: 0,
  failed: 0,

  /**
   * Test assertion helper
   */
  assert(condition, testName, expectedValue, actualValue) {
    if (condition) {
      this.results.push({ status: "PASS", name: testName });
      this.passed++;
      Logger.info(`✓ ${testName}`);
    } else {
      this.results.push({
        status: "FAIL",
        name: testName,
        expected: expectedValue,
        actual: actualValue,
      });
      this.failed++;
      Logger.error(`✗ ${testName} | Expected: ${expectedValue}, Got: ${actualValue}`);
    }
  },

  /**
   * Test hitungRataRata function
   */
  testHitungRataRata() {
    Logger.info("Testing hitungRataRata()...");

    // Test 1: Valid array
    const result1 = window.hitungRataRata(["M", "BV", "BI"]);
    this.assert(result1 === 4, "hitungRataRata - valid array", 4, result1);

    // Test 2: Empty array
    const result2 = window.hitungRataRata([]);
    this.assert(result2 === null, "hitungRataRata - empty array", null, result2);

    // Test 3: All TA (0)
    const result3 = window.hitungRataRata(["TA", "TA", "TA"]);
    this.assert(result3 === 0, "hitungRataRata - all TA", 0, result3);

    // Test 4: All M (5)
    const result4 = window.hitungRataRata(["M", "M", "M"]);
    this.assert(result4 === 5, "hitungRataRata - all M", 5, result4);

    // Test 5: Mixed valid and invalid
    const result5 = window.hitungRataRata(["M", "BV", "INVALID", "BI"]);
    const expected5 = (5 + 4 + 3) / 3; // Invalid ignored
    this.assert(result5 === expected5, "hitungRataRata - filter invalid", expected5, result5);
  },

  /**
   * Test adaDataProgram function
   */
  testAdaDataProgram() {
    Logger.info("Testing adaDataProgram()...");

    // Test 1: Valid array
    const result1 = window.adaDataProgram(["M", "BV"]);
    this.assert(result1 === true, "adaDataProgram - valid data", true, result1);

    // Test 2: Empty array
    const result2 = window.adaDataProgram([]);
    this.assert(result2 === false, "adaDataProgram - empty array", false, result2);

    // Test 3: Null
    const result3 = window.adaDataProgram(null);
    this.assert(result3 === false, "adaDataProgram - null input", false, result3);

    // Test 4: Undefined
    const result4 = window.adaDataProgram(undefined);
    this.assert(result4 === false, "adaDataProgram - undefined input", false, result4);
  },

  /**
   * Test Security validation functions
   */
  testSecurityValidation() {
    Logger.info("Testing Security validations...");

    // Test PIN validation
    const pinValid = Security.validatePin("1818");
    this.assert(pinValid.valid === true, "Security.validatePin - valid", true, pinValid.valid);

    const pinInvalid1 = Security.validatePin("18"); // Too short
    this.assert(pinInvalid1.valid === false, "Security.validatePin - too short", false, pinInvalid1.valid);

    const pinInvalid2 = Security.validatePin("abc");
    this.assert(pinInvalid2.valid === false, "Security.validatePin - non-numeric", false, pinInvalid2.valid);

    // Test Email validation
    const emailValid = Security.validateEmail("test@gmail.com");
    this.assert(emailValid.valid === true, "Security.validateEmail - valid", true, emailValid.valid);

    const emailInvalid = Security.validateEmail("invalid-email");
    this.assert(emailInvalid.valid === false, "Security.validateEmail - invalid", false, emailInvalid.valid);

    // Test Phone validation
    const phoneValid = Security.validatePhoneNumber("6281296032171");
    this.assert(phoneValid.valid === true, "Security.validatePhoneNumber - valid", true, phoneValid.valid);

    const phoneInvalid = Security.validatePhoneNumber("123");
    this.assert(phoneInvalid.valid === false, "Security.validatePhoneNumber - invalid", false, phoneInvalid.valid);

    // Test Date validation
    const dateValid = Security.validateDate("2026-08-16");
    this.assert(dateValid.valid === true, "Security.validateDate - valid", true, dateValid.valid);

    const dateInvalid = Security.validateDate("2026-13-45");
    this.assert(dateInvalid.valid === false, "Security.validateDate - invalid", false, dateInvalid.valid);

    // Test Text Length
    const textValid = Security.validateTextLength("Hello", 1, 100);
    this.assert(textValid.valid === true, "Security.validateTextLength - valid", true, textValid.valid);

    const textTooShort = Security.validateTextLength("", 1, 100);
    this.assert(textTooShort.valid === false, "Security.validateTextLength - too short", false, textTooShort.valid);

    const textTooLong = Security.validateTextLength("a".repeat(101), 1, 100);
    this.assert(textTooLong.valid === false, "Security.validateTextLength - too long", false, textTooLong.valid);
  },

  /**
   * Test Security sanitization functions
   */
  testSecuritySanitization() {
    Logger.info("Testing Security sanitization...");

    // Test escapeHtml
    const escaped = Security.escapeHtml('<script>alert("XSS")</script>');
    const expectedEscaped = "&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;";
    this.assert(escaped === expectedEscaped, "Security.escapeHtml", expectedEscaped, escaped);

    // Test sanitizeInput
    const sanitized = Security.sanitizeInput('<div onclick="alert(1)">Test</div>');
    this.assert(!sanitized.includes("onclick"), "Security.sanitizeInput - remove handlers", true, !sanitized.includes("onclick"));
  },

  /**
   * Test Logger functions
   */
  testLogger() {
    Logger.info("Testing Logger...");

    const initialCount = Logger.history.length;

    // Test log
    Logger.info("Test message");
    this.assert(Logger.history.length > initialCount, "Logger.info - add entry", true, Logger.history.length > initialCount);

    // Test log data
    const lastLog = Logger.history[Logger.history.length - 1];
    this.assert(lastLog.message === "Test message", "Logger.info - message content", "Test message", lastLog.message);
    this.assert(lastLog.level === "info", "Logger.info - level", "info", lastLog.level);
  },

  /**
   * Test rate limiting
   */
  testRateLimit() {
    Logger.info("Testing Rate Limiting...");

    // Reset before test
    Security.resetRateLimit("test_key");

    // Test 1: First attempt should be allowed
    const result1 = Security.checkRateLimit("test_key", 3, 60000);
    this.assert(result1.allowed === true, "Rate limit - first attempt", true, result1.allowed);

    // Test 2: Multiple attempts
    Security.checkRateLimit("test_key", 3, 60000);
    Security.checkRateLimit("test_key", 3, 60000);
    const result3 = Security.checkRateLimit("test_key", 3, 60000); // Should exceed limit

    this.assert(result3.allowed === false, "Rate limit - exceed limit", false, result3.allowed);

    // Cleanup
    Security.resetRateLimit("test_key");
  },

  /**
   * Run all tests
   */
  runAllTests() {
    Logger.info("=== STARTING ALL TESTS ===");

    this.testHitungRataRata();
    this.testAdaDataProgram();
    this.testSecurityValidation();
    this.testSecuritySanitization();
    this.testLogger();
    this.testRateLimit();

    // Summary
    const total = this.passed + this.failed;
    const summary = `\n=== TEST SUMMARY ===\nTotal: ${total} | Passed: ${this.passed} ✓ | Failed: ${this.failed} ✗\nSuccess Rate: ${((this.passed / total) * 100).toFixed(2)}%`;

    Logger.info(summary);
    console.log(summary);

    return { total, passed: this.passed, failed: this.failed, results: this.results };
  },

  /**
   * Export test results as JSON
   */
  exportResults() {
    const json = JSON.stringify(this.results, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `test-results_${new Date().getTime()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },
};
