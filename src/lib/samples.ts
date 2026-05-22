export interface SampleDoc {
  id: string
  label: string
  description: string
}

export const SAMPLE_DOCS: SampleDoc[] = [
  {
    id: 'fitstream',
    label: 'Fitness app trial',
    description: 'Auto-renew & data sharing',
  },
  {
    id: 'cloudvault',
    label: 'Cloud storage',
    description: 'Arbitration & liability',
  },
  {
    id: 'gym',
    label: 'Gym membership',
    description: 'Fees & cancellation',
  },
]

export const SAMPLE_TEXTS: Record<string, string> = {
  fitstream: `FITSTREAM TERMS OF SERVICE — Last updated March 2026

By creating an account you agree to these Terms. We may change these terms, pricing, or features at any time without prior notice. Continued use after changes means you accept the updated agreement.

FREE TRIAL: New users receive a 14-day free trial. After the trial period ends, your subscription will automatically renew at $19.99/month unless you cancel at least 24 hours before renewal. All subscription fees are non-refundable.

PRIVACY: We may collect precise location data to suggest nearby workouts. We may share your personal information with third-party advertising partners and sell aggregated usage data to improve our marketing. See our Privacy Policy for details.

You grant us a perpetual, worldwide, irrevocable license to use content you upload (photos, videos) for promotional purposes.

We may terminate your account at any time at our sole discretion, without prior notice. Disputes must be resolved through binding arbitration on an individual basis only. You waive any right to participate in a class action.

Marketing emails: You may receive promotional offers. You can opt-out via the link in each email.`,

  cloudvault: `CLOUDVAULT USER AGREEMENT

This service is provided "as is" without warranty of any kind. Our maximum liability for any damages is limited to $50 or the amount you paid in the last 12 months, whichever is less. We are not liable for data loss, downtime, or unauthorized access.

You agree to indemnify and hold harmless CloudVault and its affiliates against claims arising from your use of the service or content you store.

We use third-party service providers for hosting, analytics, and payment processing. Your data may be processed in other countries.

Governing law: This agreement is governed by the laws of Delaware. Courts of Wilmington, Delaware have exclusive jurisdiction except where arbitration applies.

BINDING ARBITATION: Any dispute shall be resolved through binding arbitration. Class action lawsuits and representative actions are not permitted.

We may assign this agreement to another company in connection with a merger or acquisition. Certain sections survive the termination of your account, including arbitration, indemnification, and license grants.

Account deletion: We may retain your information for up to 90 days after you request deletion for backup and legal compliance.`,

  gym: `IRONWORKS GYM MEMBERSHIP CONTRACT

Member agrees to pay $49/month. We reserve the right to increase fees or adjust pricing with 30 days email notice. Late payments incur a $25 late fee and 1.5% monthly interest on overdue balances.

Membership automatically renews each month until cancelled in writing at the front desk. Annual plans are non-refundable. No refunds for unused months or relocation.

Members must be at least 16 years old; members under 18 require parental consent.

The gym is not responsible for lost or stolen property. You use equipment at your own risk. Limitation of liability applies to all injuries except where prohibited by law.

We may change facility hours, classes, or amenities without notice. Freeze requests are subject to a $15 administrative penalty.

Biometric check-in (optional fingerprint scan) may be used for faster entry. Biometric data is stored securely and deleted within 30 days of membership end if requested.

To cancel: Submit form 30 days before next billing date. Early termination of annual contracts may incur a $150 penalty fee.`,
}
