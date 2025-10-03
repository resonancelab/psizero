import { Command } from 'commander';
import inquirer from 'inquirer';
import ora from 'ora';
import chalk from 'chalk';
import fs from 'fs/promises';
import path from 'path';
import { ResonNetClient } from '../lib/client.js';
import { output } from '../lib/output.js';

export function createKycCommand() {
  const kycCmd = new Command('kyc')
    .description('Know Your Customer (KYC) identity verification system');

  kycCmd
    .command('submit <identityId>')
    .description('Submit KYC documentation for identity verification')
    .option('-t, --type <type>', 'Verification type (individual, business, institutional)', 'individual')
    .option('-l, --level <level>', 'Verification level (basic, standard, enhanced)', 'standard')
    .option('-d, --documents <paths>', 'Comma-separated document file paths')
    .option('-m, --metadata <json>', 'Additional metadata (JSON)')
    .option('--privacy-level <level>', 'Privacy level (public, private, confidential)', 'private')
    .action(async (identityId, options) => {
      const spinner = ora('Submitting KYC documentation...').start();
      
      try {
        const client = new ResonNetClient();
        
        // Verify identity exists
        const identity = await client.getIdentity(identityId);
        if (!identity) {
          spinner.fail('Identity not found');
          return;
        }
        
        // Interactive document collection if not provided
        let documents = [];
        if (options.documents) {
          const documentPaths = options.documents.split(',').map(p => p.trim());
          
          for (const docPath of documentPaths) {
            try {
              const content = await fs.readFile(docPath);
              const fileName = path.basename(docPath);
              const fileExtension = path.extname(docPath).toLowerCase();
              
              documents.push({
                name: fileName,
                type: getDocumentType(fileName, fileExtension),
                content: content.toString('base64'),
                size: content.length,
                hash: await calculateFileHash(content)
              });
            } catch (error) {
              spinner.fail(`Failed to read document: ${docPath}`);
              console.log(chalk.red('Error:'), error.message);
              return;
            }
          }
        } else {
          spinner.stop();
          
          const requiredDocs = getRequiredDocuments(options.type, options.level);
          console.log('\n' + chalk.bold.blue('Required Documents:'));
          requiredDocs.forEach((doc, index) => {
            console.log(`  ${index + 1}. ${doc.name} - ${doc.description}`);
          });
          
          const { documentPaths } = await inquirer.prompt([{
            type: 'input',
            name: 'documentPaths',
            message: 'Enter document file paths (comma-separated):',
            validate: input => input.length > 0 || 'At least one document is required'
          }]);
          
          const paths = documentPaths.split(',').map(p => p.trim());
          
          for (const docPath of paths) {
            try {
              const content = await fs.readFile(docPath);
              const fileName = path.basename(docPath);
              const fileExtension = path.extname(docPath).toLowerCase();
              
              documents.push({
                name: fileName,
                type: getDocumentType(fileName, fileExtension),
                content: content.toString('base64'),
                size: content.length,
                hash: await calculateFileHash(content)
              });
            } catch (error) {
              console.log(chalk.red(`Failed to read document: ${docPath}`), error.message);
              return;
            }
          }
          
          spinner.start('Submitting KYC documentation...');
        }
        
        // Parse metadata
        let metadata = {};
        if (options.metadata) {
          try {
            metadata = JSON.parse(options.metadata);
          } catch (error) {
            spinner.fail('Invalid metadata JSON');
            console.log(chalk.red('Error:'), error.message);
            return;
          }
        }
        
        const submission = await client.submitKyc({
          identityId,
          type: options.type,
          level: options.level,
          documents,
          metadata,
          privacyLevel: options.privacyLevel
        });
        
        spinner.succeed('KYC documentation submitted successfully');
        console.log('\n' + chalk.bold.blue('Submission Details:'));
        console.log(`Submission ID:      ${submission.id}`);
        console.log(`Identity:           ${submission.identityId}`);
        console.log(`Type:               ${submission.type}`);
        console.log(`Level:              ${submission.level}`);
        console.log(`Status:             ${getKycStatusColor(submission.status)}`);
        console.log(`Privacy Level:      ${submission.privacyLevel}`);
        console.log(`Submitted:          ${submission.timestamp}`);
        console.log(`Documents:          ${submission.documents.length} files`);
        
        if (submission.estimatedProcessingTime) {
          console.log(`Est. Processing:    ${submission.estimatedProcessingTime}`);
        }
        
        console.log('\n' + chalk.bold.cyan('Document Summary:'));
        submission.documents.forEach((doc, index) => {
          console.log(`  ${index + 1}. ${doc.name} (${doc.type}) - ${formatFileSize(doc.size)}`);
          console.log(`     Hash: ${doc.hash.substring(0, 16)}...`);
        });
        
        if (submission.quantumEncryption) {
          console.log('\n' + chalk.bold.magenta('Quantum Encryption:'));
          console.log(`Algorithm:          ${submission.quantumEncryption.algorithm}`);
          console.log(`Key Distribution:   ${submission.quantumEncryption.keyDistribution}`);
          console.log(`Security Level:     ${submission.quantumEncryption.securityLevel} bits`);
        }
        
        if (submission.complianceChecks) {
          console.log('\n' + chalk.bold.yellow('Compliance Checks:'));
          submission.complianceChecks.forEach(check => {
            const status = check.passed ? chalk.green('✓') : chalk.red('✗');
            console.log(`  ${status} ${check.name}: ${check.description}`);
          });
        }
        
        console.log('\n' + chalk.bold.green('Next Steps:'));
        console.log(`1. Track verification progress: resonnet kyc status ${submission.id}`);
        console.log(`2. You will be notified when verification is complete`);
        console.log(`3. Additional documents may be requested if needed`);
      } catch (error) {
        spinner.fail('Failed to submit KYC documentation');
        output.error(error.message);
        process.exit(1);
      }
    });

  kycCmd
    .command('status <submissionId>')
    .description('Check KYC verification status')
    .option('-d, --detailed', 'Show detailed verification information')
    .action(async (submissionId, options) => {
      const spinner = ora('Fetching KYC status...').start();
      
      try {
        const client = new ResonNetClient();
        const status = await client.getKycStatus(submissionId, { detailed: options.detailed });
        
        spinner.succeed('KYC status retrieved');
        console.log('\n' + chalk.bold.blue('KYC Verification Status:'));
        console.log(`Submission ID:      ${status.submissionId}`);
        console.log(`Identity:           ${status.identityId}`);
        console.log(`Status:             ${getKycStatusColor(status.status)}`);
        console.log(`Level:              ${status.level}`);
        console.log(`Progress:           ${status.progress}%`);
        console.log(`Submitted:          ${status.submittedAt}`);
        console.log(`Last Updated:       ${status.lastUpdated}`);
        
        if (status.completedAt) {
          console.log(`Completed:          ${status.completedAt}`);
        }
        
        if (status.expiresAt) {
          console.log(`Expires:            ${status.expiresAt}`);
        }
        
        if (status.currentStep) {
          console.log('\n' + chalk.bold.cyan('Current Step:'));
          console.log(`Step:               ${status.currentStep.name}`);
          console.log(`Description:        ${status.currentStep.description}`);
          console.log(`Estimated Time:     ${status.currentStep.estimatedTime || 'Unknown'}`);
        }
        
        if (status.verificationSteps && options.detailed) {
          console.log('\n' + chalk.bold.yellow('Verification Steps:'));
          status.verificationSteps.forEach((step, index) => {
            const icon = step.completed ? '✓' : step.active ? '⟳' : '○';
            const color = step.completed ? chalk.green : step.active ? chalk.blue : chalk.gray;
            
            console.log(`  ${color(icon)} ${step.name}`);
            if (step.completed && step.completedAt) {
              console.log(`     Completed: ${step.completedAt}`);
            }
            if (step.notes) {
              console.log(`     Notes: ${step.notes}`);
            }
          });
        }
        
        if (status.documentReview) {
          console.log('\n' + chalk.bold.green('Document Review:'));
          status.documentReview.forEach(review => {
            const statusIcon = review.status === 'approved' ? chalk.green('✓') :
                              review.status === 'rejected' ? chalk.red('✗') :
                              chalk.yellow('⚠');
            
            console.log(`  ${statusIcon} ${review.documentName}: ${review.status}`);
            if (review.comments) {
              console.log(`     Comments: ${review.comments}`);
            }
          });
        }
        
        if (status.additionalRequirements && status.additionalRequirements.length > 0) {
          console.log('\n' + chalk.bold.red('Additional Requirements:'));
          status.additionalRequirements.forEach(req => {
            console.log(`  • ${req.description}`);
            if (req.deadline) {
              console.log(`    Deadline: ${req.deadline}`);
            }
          });
        }
        
        if (status.verificationResult && status.status === 'completed') {
          console.log('\n' + chalk.bold.blue('Verification Result:'));
          console.log(`Result:             ${status.verificationResult.approved ? chalk.green('APPROVED') : chalk.red('REJECTED')}`);
          console.log(`Confidence Score:   ${status.verificationResult.confidenceScore.toFixed(2)}%`);
          console.log(`Risk Level:         ${getRiskLevelColor(status.verificationResult.riskLevel)}`);
          
          if (status.verificationResult.certificate) {
            console.log(`Certificate ID:     ${status.verificationResult.certificate.id}`);
            console.log(`Valid Until:        ${status.verificationResult.certificate.expiresAt}`);
          }
        }
        
        if (status.complianceFlags && status.complianceFlags.length > 0) {
          console.log('\n' + chalk.bold.yellow('Compliance Flags:'));
          status.complianceFlags.forEach(flag => {
            const severity = flag.severity === 'high' ? chalk.red(flag.severity) :
                           flag.severity === 'medium' ? chalk.yellow(flag.severity) :
                           chalk.blue(flag.severity);
            console.log(`  ${severity}: ${flag.description}`);
          });
        }
      } catch (error) {
        spinner.fail('Failed to fetch KYC status');
        output.error(error.message);
        process.exit(1);
      }
    });

  kycCmd
    .command('list')
    .description('List KYC submissions')
    .option('-i, --identity <identityId>', 'Filter by identity')
    .option('-s, --status <status>', 'Filter by status (pending, processing, completed, rejected)')
    .option('-l, --level <level>', 'Filter by verification level')
    .option('--limit <count>', 'Maximum number of submissions', '20')
    .action(async (options) => {
      const spinner = ora('Fetching KYC submissions...').start();
      
      try {
        const client = new ResonNetClient();
        const submissions = await client.listKycSubmissions({
          identityId: options.identity,
          status: options.status,
          level: options.level,
          limit: parseInt(options.limit)
        });
        
        spinner.succeed('KYC submissions retrieved');
        
        if (submissions.length === 0) {
          console.log(chalk.yellow('No KYC submissions found'));
          return;
        }
        
        console.log('\n' + chalk.bold.blue(`KYC Submissions (${submissions.length}):`));
        console.log(chalk.gray('─'.repeat(100)));
        
        submissions.forEach(submission => {
          const statusColor = getKycStatusColor(submission.status);
          const levelColor = getLevelColor(submission.level);
          
          console.log(`${chalk.cyan(submission.id.substring(0, 12))}... ${statusColor} ${levelColor}`);
          console.log(`  Identity: ${submission.identityId} | Type: ${submission.type}`);
          console.log(`  Submitted: ${submission.submittedAt} | Progress: ${submission.progress}%`);
          
          if (submission.completedAt) {
            console.log(`  Completed: ${submission.completedAt}`);
          }
          
          if (submission.expiresAt) {
            console.log(`  Expires: ${submission.expiresAt}`);
          }
          
          console.log('');
        });
        
        // Summary statistics
        const statusCounts = submissions.reduce((acc, sub) => {
          acc[sub.status] = (acc[sub.status] || 0) + 1;
          return acc;
        }, {});
        
        const levelCounts = submissions.reduce((acc, sub) => {
          acc[sub.level] = (acc[sub.level] || 0) + 1;
          return acc;
        }, {});
        
        console.log(chalk.bold.yellow('Summary:'));
        console.log('Status Distribution:');
        Object.entries(statusCounts).forEach(([status, count]) => {
          console.log(`  ${getKycStatusColor(status)}: ${count}`);
        });
        
        console.log('Level Distribution:');
        Object.entries(levelCounts).forEach(([level, count]) => {
          console.log(`  ${getLevelColor(level)}: ${count}`);
        });
      } catch (error) {
        spinner.fail('Failed to list KYC submissions');
        output.error(error.message);
        process.exit(1);
      }
    });

  kycCmd
    .command('certificate <identityId>')
    .description('Get KYC verification certificate')
    .option('-f, --format <format>', 'Certificate format (json, pdf, xml)', 'json')
    .option('-o, --output <file>', 'Output file path')
    .action(async (identityId, options) => {
      const spinner = ora('Fetching KYC certificate...').start();
      
      try {
        const client = new ResonNetClient();
        const certificate = await client.getKycCertificate({
          identityId,
          format: options.format
        });
        
        if (!certificate) {
          spinner.fail('No valid KYC certificate found');
          console.log(chalk.yellow('Identity may not be verified or certificate may have expired'));
          return;
        }
        
        spinner.succeed('KYC certificate retrieved');
        
        if (options.output) {
          // Save to file
          const content = options.format === 'json' ? 
                         JSON.stringify(certificate, null, 2) : 
                         certificate.content;
          
          await fs.writeFile(options.output, content);
          console.log(chalk.green(`Certificate saved to: ${options.output}`));
        } else {
          // Display certificate information
          console.log('\n' + chalk.bold.blue('KYC Certificate:'));
          console.log(`Certificate ID:     ${certificate.id}`);
          console.log(`Identity:           ${certificate.identityId}`);
          console.log(`Level:              ${getLevelColor(certificate.level)}`);
          console.log(`Status:             ${certificate.valid ? chalk.green('VALID') : chalk.red('INVALID')}`);
          console.log(`Issued:             ${certificate.issuedAt}`);
          console.log(`Expires:            ${certificate.expiresAt}`);
          console.log(`Issuer:             ${certificate.issuer}`);
          
          if (certificate.verificationDetails) {
            console.log('\n' + chalk.bold.cyan('Verification Details:'));
            console.log(`Confidence Score:   ${certificate.verificationDetails.confidenceScore.toFixed(2)}%`);
            console.log(`Risk Level:         ${getRiskLevelColor(certificate.verificationDetails.riskLevel)}`);
            console.log(`Verification Date:  ${certificate.verificationDetails.verifiedAt}`);
          }
          
          if (certificate.attributes) {
            console.log('\n' + chalk.bold.green('Verified Attributes:'));
            certificate.attributes.forEach(attr => {
              const verifiedIcon = attr.verified ? chalk.green('✓') : chalk.red('✗');
              console.log(`  ${verifiedIcon} ${attr.name}: ${attr.verified ? 'Verified' : 'Not Verified'}`);
            });
          }
          
          if (certificate.digitalSignature) {
            console.log('\n' + chalk.bold.magenta('Digital Signature:'));
            console.log(`Algorithm:          ${certificate.digitalSignature.algorithm}`);
            console.log(`Signature:          ${certificate.digitalSignature.signature.substring(0, 32)}...`);
            console.log(`Valid:              ${certificate.digitalSignature.valid ? '✓' : '✗'}`);
          }
          
          if (options.format === 'json') {
            console.log('\n' + chalk.bold.yellow('Full Certificate (JSON):'));
            console.log(JSON.stringify(certificate, null, 2));
          }
        }
      } catch (error) {
        spinner.fail('Failed to fetch KYC certificate');
        output.error(error.message);
        process.exit(1);
      }
    });

  kycCmd
    .command('revoke <submissionId>')
    .description('Revoke KYC verification')
    .option('-r, --reason <reason>', 'Revocation reason')
    .option('--force', 'Force revocation without confirmation')
    .action(async (submissionId, options) => {
      const spinner = ora('Revoking KYC verification...').start();
      
      try {
        const client = new ResonNetClient();
        
        // Get submission details first
        const submission = await client.getKycStatus(submissionId);
        if (!submission) {
          spinner.fail('KYC submission not found');
          return;
        }
        
        if (submission.status !== 'completed') {
          spinner.fail('Can only revoke completed verifications');
          console.log(chalk.red(`Current status: ${submission.status}`));
          return;
        }
        
        if (!options.force) {
          spinner.stop();
          console.log('\n' + chalk.bold.yellow('Revocation Warning:'));
          console.log(`This will revoke KYC verification for identity: ${submission.identityId}`);
          console.log(`Verification level: ${submission.level}`);
          console.log(`Completed: ${submission.completedAt}`);
          
          const { confirm } = await inquirer.prompt([{
            type: 'confirm',
            name: 'confirm',
            message: 'Are you sure you want to revoke this verification?',
            default: false
          }]);
          
          if (!confirm) {
            console.log(chalk.yellow('Revocation cancelled'));
            return;
          }
          
          spinner.start('Revoking verification...');
        }
        
        const revocation = await client.revokeKyc({
          submissionId,
          reason: options.reason || 'Manual revocation'
        });
        
        spinner.succeed('KYC verification revoked');
        console.log('\n' + chalk.bold.blue('Revocation Details:'));
        console.log(`Revocation ID:      ${revocation.id}`);
        console.log(`Submission ID:      ${revocation.submissionId}`);
        console.log(`Identity:           ${revocation.identityId}`);
        console.log(`Reason:             ${revocation.reason}`);
        console.log(`Revoked At:         ${revocation.revokedAt}`);
        console.log(`Revoked By:         ${revocation.revokedBy}`);
        
        if (revocation.affectedServices && revocation.affectedServices.length > 0) {
          console.log('\n' + chalk.bold.yellow('Affected Services:'));
          revocation.affectedServices.forEach(service => {
            console.log(`  • ${service.name}: ${service.action}`);
          });
        }
        
        console.log('\n' + chalk.bold.red('Important:'));
        console.log('• Identity verification status has been revoked');
        console.log('• Access to verified-only features may be restricted');
        console.log('• A new KYC submission will be required for re-verification');
      } catch (error) {
        spinner.fail('Failed to revoke KYC verification');
        output.error(error.message);
        process.exit(1);
      }
    });

  return kycCmd;
}

// Helper functions
function getKycStatusColor(status) {
  switch (status) {
    case 'pending': return chalk.yellow(status);
    case 'processing': return chalk.blue(status);
    case 'completed': return chalk.green(status);
    case 'rejected': return chalk.red(status);
    case 'expired': return chalk.gray(status);
    case 'revoked': return chalk.red.bold(status);
    default: return chalk.white(status);
  }
}

function getLevelColor(level) {
  switch (level) {
    case 'basic': return chalk.blue(level);
    case 'standard': return chalk.yellow(level);
    case 'enhanced': return chalk.green(level);
    default: return chalk.white(level);
  }
}

function getRiskLevelColor(level) {
  switch (level) {
    case 'low': return chalk.green(level);
    case 'medium': return chalk.yellow(level);
    case 'high': return chalk.red(level);
    case 'critical': return chalk.red.bold(level);
    default: return chalk.white(level);
  }
}

function getDocumentType(fileName, extension) {
  const name = fileName.toLowerCase();
  
  if (name.includes('passport') || extension === '.pdf' && name.includes('id')) {
    return 'passport';
  }
  if (name.includes('license') || name.includes('driver')) {
    return 'drivers_license';
  }
  if (name.includes('utility') || name.includes('bill')) {
    return 'utility_bill';
  }
  if (name.includes('bank') || name.includes('statement')) {
    return 'bank_statement';
  }
  if (name.includes('selfie') || name.includes('photo')) {
    return 'selfie';
  }
  
  return 'other';
}

function getRequiredDocuments(type, level) {
  const docs = {
    individual: {
      basic: [
        { name: 'Government ID', description: 'Passport, driver\'s license, or national ID' },
        { name: 'Selfie', description: 'Clear photo of yourself holding the ID' }
      ],
      standard: [
        { name: 'Government ID', description: 'Passport, driver\'s license, or national ID' },
        { name: 'Proof of Address', description: 'Utility bill or bank statement (last 3 months)' },
        { name: 'Selfie', description: 'Clear photo of yourself holding the ID' }
      ],
      enhanced: [
        { name: 'Government ID', description: 'Passport, driver\'s license, or national ID' },
        { name: 'Proof of Address', description: 'Utility bill or bank statement (last 3 months)' },
        { name: 'Bank Statement', description: 'Recent bank statement showing income' },
        { name: 'Selfie', description: 'Clear photo of yourself holding the ID' },
        { name: 'Additional Verification', description: 'Secondary form of identification' }
      ]
    },
    business: {
      basic: [
        { name: 'Business Registration', description: 'Certificate of incorporation or business license' },
        { name: 'Director ID', description: 'Government ID of authorized representative' }
      ],
      standard: [
        { name: 'Business Registration', description: 'Certificate of incorporation or business license' },
        { name: 'Director ID', description: 'Government ID of authorized representative' },
        { name: 'Business Address', description: 'Proof of business address' },
        { name: 'Financial Statement', description: 'Recent business financial statement' }
      ],
      enhanced: [
        { name: 'Business Registration', description: 'Certificate of incorporation or business license' },
        { name: 'Director ID', description: 'Government ID of authorized representative' },
        { name: 'Business Address', description: 'Proof of business address' },
        { name: 'Financial Statement', description: 'Audited financial statements' },
        { name: 'Beneficial Ownership', description: 'Details of beneficial owners (>25% stake)' },
        { name: 'Compliance Certificate', description: 'Regulatory compliance documentation' }
      ]
    }
  };
  
  return docs[type]?.[level] || docs.individual.basic;
}

async function calculateFileHash(content) {
  const crypto = await import('crypto');
  return crypto.createHash('sha256').update(content).digest('hex');
}

function formatFileSize(bytes) {
  const sizes = ['B', 'KB', 'MB', 'GB'];
  if (bytes === 0) return '0 B';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
}