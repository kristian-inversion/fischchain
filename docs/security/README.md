# Security Guide

Comprehensive security practices and considerations for Fischchain.

## Table of Contents

1. [Security Model](#security-model)
2. [Smart Contract Security](#smart-contract-security)
3. [Operational Security](#operational-security)
4. [Access Control](#access-control)
5. [Incident Response](#incident-response)
6. [Audit Reports](#audit-reports)

---

## Security Model

### Multi-Layer Security

```
┌─────────────────────────────────────────┐
│  Layer 1: Consensus Security            │
│  - Validator staking                    │
│  - Avalanche consensus (Snowman)        │
│  - Economic finality                    │
└─────────────────────────────────────────┘
           ↓
┌─────────────────────────────────────────┐
│  Layer 2: Smart Contract Security       │
│  - Audited contracts                    │
│  - OpenZeppelin base implementations    │
│  - Comprehensive tests (>90% coverage)  │
└─────────────────────────────────────────┘
           ↓
┌─────────────────────────────────────────┐
│  Layer 3: Operational Security          │
│  - Multisig governance                  │
│  - Hardware wallet signing              │
│  - Timelock for critical changes        │
└─────────────────────────────────────────┘
           ↓
┌─────────────────────────────────────────┐
│  Layer 4: Monitoring & Response         │
│  - Real-time alerting                   │
│  - Anomaly detection                    │
│  - Incident response procedures         │
└─────────────────────────────────────────┘
```

### Threat Model

**Threats We Protect Against:**

1. **Consensus Attacks**
   - 51% attacks (via staking requirements)
   - Long-range attacks (via finality)
   - Eclipse attacks (via Avalanche network)

2. **Smart Contract Vulnerabilities**
   - Reentrancy attacks
   - Integer overflow/underflow
   - Access control bypasses
   - Logic errors

3. **Economic Attacks**
   - Flash loan attacks (where applicable)
   - Fee manipulation
   - MEV exploitation

4. **Operational Attacks**
   - Compromised admin keys
   - Social engineering
   - Insider threats

**Out of Scope:**

- User private key management
- Client-side vulnerabilities
- DNS attacks
- DDoS (handled at infrastructure level)

---

## Smart Contract Security

### Development Practices

1. **Use Battle-Tested Libraries**
   ```solidity
   import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
   import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
   import "@openzeppelin/contracts/access/AccessControl.sol";
   ```

2. **Follow Checks-Effects-Interactions Pattern**
   ```solidity
   function withdraw(uint256 amount) external {
       // Checks
       require(balance[msg.sender] >= amount, "Insufficient balance");
       
       // Effects
       balance[msg.sender] -= amount;
       
       // Interactions
       (bool success, ) = msg.sender.call{value: amount}("");
       require(success, "Transfer failed");
   }
   ```

3. **Use SafeMath (if <0.8.0) or Native Overflow Checks**
   ```solidity
   // Solidity 0.8+ has built-in overflow protection
   pragma solidity ^0.8.19;
   
   uint256 result = a + b; // Will revert on overflow
   ```

4. **Implement Reentrancy Protection**
   ```solidity
   import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
   
   contract Treasury is ReentrancyGuard {
       function withdraw() external nonReentrant {
           // Safe from reentrancy
       }
   }
   ```

### Code Review Checklist

- [ ] All external/public functions have access control
- [ ] No unchecked external calls
- [ ] Reentrancy protection where needed
- [ ] Integer arithmetic is safe
- [ ] Events emitted for critical state changes
- [ ] No hardcoded addresses or magic numbers
- [ ] Proper error messages
- [ ] Gas optimization considered
- [ ] NatSpec documentation complete

### Testing Requirements

1. **Unit Tests**
   - Test each function independently
   - Test both success and failure cases
   - Aim for >90% code coverage

2. **Integration Tests**
   - Test contract interactions
   - Test with realistic scenarios
   - Include edge cases

3. **Invariant Tests**
   ```solidity
   // Example: Total supply should never change
   function invariant_totalSupply() public {
       assertEq(token.totalSupply(), INITIAL_SUPPLY);
   }
   ```

4. **Fuzz Testing**
   ```solidity
   function testFuzz_deposit(uint256 amount) public {
       vm.assume(amount > 0 && amount <= 100 ether);
       wfsh.deposit{value: amount}();
       assertEq(wfsh.balanceOf(msg.sender), amount);
   }
   ```

### Common Vulnerabilities

#### 1. Reentrancy

**Vulnerable:**
```solidity
function withdraw(uint256 amount) external {
    (bool success, ) = msg.sender.call{value: amount}("");
    balance[msg.sender] -= amount; // After external call!
}
```

**Secure:**
```solidity
function withdraw(uint256 amount) external nonReentrant {
    balance[msg.sender] -= amount; // Before external call
    (bool success, ) = msg.sender.call{value: amount}("");
    require(success);
}
```

#### 2. Access Control

**Vulnerable:**
```solidity
function setAdmin(address newAdmin) external {
    admin = newAdmin; // Anyone can call!
}
```

**Secure:**
```solidity
function setAdmin(address newAdmin) external onlyAdmin {
    require(newAdmin != address(0));
    admin = newAdmin;
}
```

#### 3. Integer Overflow (Pre-0.8.0)

**Vulnerable:**
```solidity
function add(uint256 a, uint256 b) public pure returns (uint256) {
    return a + b; // Can overflow in <0.8.0
}
```

**Secure:**
```solidity
// In Solidity 0.8+, automatic overflow protection
function add(uint256 a, uint256 b) public pure returns (uint256) {
    return a + b; // Will revert on overflow
}
```

---

## Operational Security

### Multisig Best Practices

1. **Use Gnosis Safe**
   - Industry standard
   - Well audited
   - Excellent UX

2. **Threshold Configuration**
   - **3/5** for normal operations
   - **5/9** for high-security operations
   - Never use 1-of-N (defeats purpose)

3. **Signer Distribution**
   - Geographic distribution
   - Different timezones
   - Mix of team + trusted partners

4. **Hardware Wallets**
   - **REQUIRED** for all signers
   - Ledger or Trezor
   - Multiple backups of seed phrases
   - Store in secure locations

### Key Management

1. **Private Key Storage**
   ```
   ✅ Hardware wallets (Ledger, Trezor)
   ✅ Encrypted key management services (AWS KMS, GCP KMS)
   ✅ Air-gapped computers for long-term storage
   
   ❌ NEVER plain text files
   ❌ NEVER in code repositories
   ❌ NEVER on cloud storage without encryption
   ❌ NEVER on internet-connected machines (for mainnet)
   ```

2. **Key Rotation**
   - Rotate admin addresses every 6-12 months
   - Use timelock for rotation
   - Document procedure
   - Test on testnet first

3. **Emergency Keys**
   - Separate emergency multisig
   - Higher threshold (7/11)
   - Only for critical situations
   - Publicize addresses for transparency

### Environment Variables

```bash
# .env file (NEVER COMMIT!)

# Development keys (publicly known test keys OK)
DEV_PRIVATE_KEY=0x...

# Testnet keys (test funds only)
TESTNET_PRIVATE_KEY=0x...

# Production keys (NEVER put real keys here)
# Use hardware wallet or KMS instead
PROD_MULTISIG_ADDRESS=0x...
```

### Deployment Security

1. **Pre-Deployment**
   - Run full test suite
   - Verify on local network
   - Test on testnet for 2+ weeks
   - Complete security audit

2. **During Deployment**
   - Use multisig for deployment
   - Verify all addresses
   - Double-check parameters
   - Have rollback plan

3. **Post-Deployment**
   - Verify contract code
   - Transfer ownership to multisig
   - Revoke deployer permissions
   - Monitor for anomalies

---

## Access Control

### Precompile Admin Security

**Current Configuration:**
```json
{
  "feeManagerConfig": {
    "adminAddresses": ["0xMULTISIG_ADDRESS"]
  },
  "rewardManagerConfig": {
    "adminAddresses": ["0xMULTISIG_ADDRESS"]
  },
  "contractNativeMinterConfig": {
    "adminAddresses": ["0xMULTISIG_ADDRESS"]
  }
}
```

**Security Requirements:**

1. **Admin Addresses MUST be:**
   - Gnosis Safe multisig (minimum 3/5)
   - Hardware wallet signers only
   - Geographically distributed
   - Regularly tested

2. **Admin Actions MUST:**
   - Go through timelock (2 days minimum)
   - Be publicly announced in advance
   - Include detailed reasoning
   - Be monitored and logged

3. **Admin Addresses MUST NOT:**
   - Be EOAs (externally owned accounts)
   - Be on hot wallets
   - Be controlled by single individual
   - Be used for other purposes

### Role-Based Access Control

```solidity
contract TreasuryWithRoles is AccessControl {
    bytes32 public constant TREASURER_ROLE = keccak256("TREASURER");
    bytes32 public constant AUDITOR_ROLE = keccak256("AUDITOR");
    
    function withdraw(uint256 amount) external onlyRole(TREASURER_ROLE) {
        // Only treasurers can withdraw
    }
    
    function audit() external view onlyRole(AUDITOR_ROLE) returns (Report memory) {
        // Only auditors can audit
    }
}
```

---

## Incident Response

### Response Team

**Core Team:**
- Security Lead
- Lead Developer
- DevOps Engineer
- Communications Lead

**Extended Team:**
- External security auditor (on retainer)
- Legal counsel
- PR/Communications team

### Incident Severity Levels

**Critical (P0):**
- Funds at immediate risk
- Network halt
- Consensus failure
- Response time: Immediate

**High (P1):**
- Potential vulnerability discovered
- Unusual activity detected
- Minor funds at risk
- Response time: <1 hour

**Medium (P2):**
- Performance degradation
- Non-critical bug discovered
- Response time: <4 hours

**Low (P3):**
- Minor issues
- Feature requests
- Documentation errors
- Response time: <24 hours

### Response Procedures

#### P0 - Critical Incident

1. **Immediate (0-15 minutes)**
   - Alert all core team members
   - Assess situation
   - If necessary, pause contracts (if pausable)
   - Begin incident log

2. **Short Term (15-60 minutes)**
   - Identify root cause
   - Develop mitigation plan
   - Coordinate with validators if network action needed
   - Prepare public statement

3. **Resolution (1-24 hours)**
   - Implement fix
   - Test thoroughly
   - Deploy via emergency multisig
   - Monitor for issues

4. **Post-Incident (1-7 days)**
   - Publish detailed post-mortem
   - Compensate affected users (if applicable)
   - Implement preventive measures
   - Update security procedures

#### Security Vulnerability Disclosure

**If you discover a vulnerability:**

1. **DO NOT** disclose publicly
2. Email: security@fischchain.xyz
3. Include:
   - Description of vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)
4. We will respond within 48 hours
5. Bounty program available (details TBD)

---

## Audit Reports

### Pre-Launch Audits

**Required before mainnet:**
- [ ] Smart contract audit (Tier 1 firm)
- [ ] Economic model review
- [ ] Validator infrastructure security review
- [ ] Operational security assessment

**Recommended Audit Firms:**
- OpenZeppelin
- Trail of Bits
- ConsenSys Diligence
- Sigma Prime
- Quantstamp

### Ongoing Security

1. **Regular Audits**
   - Re-audit after major upgrades
   - Annual security review
   - Continuous bug bounty program

2. **Bug Bounty Program**
   - Critical: $50,000+
   - High: $10,000 - $50,000
   - Medium: $1,000 - $10,000
   - Low: $100 - $1,000

3. **Security Monitoring**
   - Real-time transaction monitoring
   - Anomaly detection
   - Automated alerts
   - Weekly security reviews

---

## Security Contacts

**Security Team:** security@fischchain.xyz  
**Emergency Contact:** [Encrypted contact method]  
**Bug Bounty:** bounty@fischchain.xyz

**Response Times:**
- Critical issues: Immediate
- Security inquiries: 48 hours
- Bug bounty submissions: 7 days

---

## Related Documentation

- [Architecture Overview](../architecture/README.md)
- [Deployment Guide](../operations/deployment.md)
- [Governance Procedures](../operations/governance.md)

