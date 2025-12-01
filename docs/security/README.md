# Security Guide

Security practices and considerations for Fischchain.

## Security Model

Multi-layer defense approach:

1. **Consensus Layer**: Avalanche Snowman consensus with validator staking
2. **Contract Layer**: Audited contracts, OpenZeppelin base implementations, >90% test coverage
3. **Operational Layer**: Multisig governance, hardware wallets, timelock controls
4. **Monitoring Layer**: Real-time alerting, anomaly detection, incident response

### Threat Model

**Protected Against:**
- 51% attacks (via staking requirements)
- Smart contract vulnerabilities (reentrancy, overflow, access control)
- Economic attacks (flash loans, fee manipulation)
- Operational attacks (compromised keys, social engineering)

**Out of Scope:**
- User private key management
- Client-side vulnerabilities
- DNS attacks
- DDoS (infrastructure level)

## Smart Contract Security

### Development Standards

1. Use battle-tested libraries (OpenZeppelin)
2. Follow checks-effects-interactions pattern
3. Use Solidity 0.8+ for automatic overflow protection
4. Implement reentrancy guards where needed
5. Comprehensive access control
6. Emit events for state changes

### Example: Secure Withdraw

```solidity
function withdraw(uint256 amount) external nonReentrant {
    // Checks
    require(balance[msg.sender] >= amount, "Insufficient balance");
    
    // Effects
    balance[msg.sender] -= amount;
    
    // Interactions
    (bool success, ) = msg.sender.call{value: amount}("");
    require(success, "Transfer failed");
}
```

### Code Review Checklist

- [ ] Access control on all external/public functions
- [ ] No unchecked external calls
- [ ] Reentrancy protection where needed
- [ ] Safe integer arithmetic
- [ ] Events for critical state changes
- [ ] No hardcoded addresses or magic numbers
- [ ] Proper error messages
- [ ] NatSpec documentation

### Testing Requirements

1. **Unit Tests**: Each function, success and failure cases, >90% coverage
2. **Integration Tests**: Contract interactions, realistic scenarios, edge cases
3. **Invariant Tests**: Verify system-wide properties
4. **Fuzz Testing**: Test with random inputs

Example invariant test:
```solidity
function invariant_totalSupply() public {
    assertEq(token.totalSupply(), INITIAL_SUPPLY);
}
```

## Operational Security

### Multisig Requirements

**Configuration:**
- Use Gnosis Safe
- Minimum 3/5 threshold (normal ops)
- 5/9 threshold for critical operations
- Never use 1-of-N

**Signer Requirements:**
- Hardware wallets mandatory (Ledger/Trezor)
- Geographic distribution
- Different timezones
- Mix of team + trusted partners

### Key Management

**Approved Storage:**
- Hardware wallets (Ledger, Trezor)
- Encrypted key management services (AWS KMS, GCP KMS)
- Air-gapped computers for long-term storage

**Prohibited:**
- Plain text files
- Code repositories
- Unencrypted cloud storage
- Internet-connected machines (mainnet keys)

**Key Rotation:**
- Rotate admin addresses every 6-12 months
- Use timelock for rotation
- Test on testnet first
- Document procedure

### Environment Variables

```bash
# .env file (NEVER COMMIT)

# Development (public test keys OK)
DEV_PRIVATE_KEY=0x...

# Testnet (test funds only)
TESTNET_PRIVATE_KEY=0x...

# Production (NEVER put real keys here)
# Use hardware wallet or KMS instead
PROD_MULTISIG_ADDRESS=0x...
```

### Deployment Security

**Pre-Deployment:**
- Full test suite passes
- Verified on local network
- 2+ weeks on testnet
- Security audit complete

**During Deployment:**
- Use multisig
- Verify all addresses
- Double-check parameters
- Have rollback plan

**Post-Deployment:**
- Verify contract code
- Transfer ownership to multisig
- Revoke deployer permissions
- Monitor for anomalies

## Access Control

### Precompile Admin Security

All precompile admin addresses MUST be:
- Gnosis Safe multisig (minimum 3/5)
- Hardware wallet signers only
- Geographically distributed
- Regularly tested

All admin actions MUST:
- Go through timelock (2 days minimum)
- Be publicly announced in advance
- Include detailed reasoning
- Be monitored and logged

Admin addresses MUST NOT:
- Be EOAs
- Be on hot wallets
- Be controlled by single individual
- Be used for other purposes

### Genesis Configuration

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

## Incident Response

### Response Team

**Core Team:**
- Security Lead
- Lead Developer
- DevOps Engineer
- Communications Lead

**Extended Team:**
- External security auditor
- Legal counsel
- PR/Communications

### Severity Levels

**Critical (P0):**
- Funds at immediate risk
- Network halt
- Consensus failure
- Response: Immediate

**High (P1):**
- Potential vulnerability
- Unusual activity
- Minor funds at risk
- Response: <1 hour

**Medium (P2):**
- Performance degradation
- Non-critical bug
- Response: <4 hours

**Low (P3):**
- Minor issues
- Feature requests
- Documentation errors
- Response: <24 hours

### P0 Response Procedure

**Immediate (0-15 minutes):**
- Alert all core team
- Assess situation
- Pause contracts if necessary
- Begin incident log

**Short Term (15-60 minutes):**
- Identify root cause
- Develop mitigation plan
- Coordinate with validators
- Prepare public statement

**Resolution (1-24 hours):**
- Implement fix
- Test thoroughly
- Deploy via emergency multisig
- Monitor for issues

**Post-Incident (1-7 days):**
- Publish post-mortem
- Compensate affected users (if applicable)
- Implement preventive measures
- Update security procedures

### Vulnerability Disclosure

If you discover a vulnerability:

1. DO NOT disclose publicly
2. Email: security@fischchain.xyz
3. Include:
   - Description of vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)
4. We respond within 48 hours
5. Bug bounty available

## Audits and Bug Bounty

### Pre-Launch Requirements

- [ ] Smart contract audit (Tier 1 firm)
- [ ] Economic model review
- [ ] Validator infrastructure review
- [ ] Operational security assessment

**Recommended Auditors:**
- OpenZeppelin
- Trail of Bits
- ConsenSys Diligence
- Sigma Prime
- Quantstamp

### Bug Bounty

- Critical: $50,000+
- High: $10,000 - $50,000
- Medium: $1,000 - $10,000
- Low: $100 - $1,000

### Ongoing Security

- Re-audit after major upgrades
- Annual security review
- Continuous bug bounty program
- Real-time transaction monitoring
- Weekly security reviews

## Common Vulnerabilities

### Reentrancy

**Vulnerable:**
```solidity
function withdraw(uint256 amount) external {
    (bool success, ) = msg.sender.call{value: amount}("");
    balance[msg.sender] -= amount; // After external call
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

### Access Control

**Vulnerable:**
```solidity
function setAdmin(address newAdmin) external {
    admin = newAdmin; // Anyone can call
}
```

**Secure:**
```solidity
function setAdmin(address newAdmin) external onlyAdmin {
    require(newAdmin != address(0));
    admin = newAdmin;
}
```

### Integer Overflow (Pre-0.8.0)

**Vulnerable (Solidity <0.8.0):**
```solidity
function add(uint256 a, uint256 b) public pure returns (uint256) {
    return a + b; // Can overflow
}
```

**Secure (Solidity 0.8+):**
```solidity
function add(uint256 a, uint256 b) public pure returns (uint256) {
    return a + b; // Will revert on overflow
}
```

## Security Contacts

- Security Team: security@fischchain.xyz
- Bug Bounty: bounty@fischchain.xyz
- Emergency: [Encrypted contact method]

**Response Times:**
- Critical issues: Immediate
- Security inquiries: 48 hours
- Bug bounty submissions: 7 days

## Related Documentation

- [Architecture Overview](../architecture/README.md)
- [Deployment Guide](../operations/deployment.md)
- [Precompile Reference](../architecture/precompiles.md)
