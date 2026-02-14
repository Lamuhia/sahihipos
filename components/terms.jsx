import React from "react";
import { ScrollView, Text, View, StyleSheet, Pressable } from "react-native";

export default function TermsAndPrivacyScreen(props) {
  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <Text style={styles.title}>Terms & Conditions and Privacy Policy</Text>

        <Text style={styles.subtitle}>[Your POS App Name]</Text>

        <Text style={styles.paragraph}>
          By using this Point of Sale (POS) application, you agree to the
          following Terms & Conditions and Privacy Policy. If you do not agree,
          please do not use the application.
        </Text>

        {/* SECTION */}
        <Text style={styles.heading}>1. Eligibility</Text>
        <Text style={styles.paragraph}>
          You must be at least 18 years old and legally authorized to operate a
          business to use this application.
        </Text>

        <Text style={styles.heading}>2. Description of Service</Text>
        <Text style={styles.paragraph}>
          This POS application provides tools for recording sales, managing
          inventory, tracking customers, generating reports, and integrating
          with payment services where available.
        </Text>

        <Text style={styles.heading}>3. Account Responsibility</Text>
        <Text style={styles.paragraph}>
          You are responsible for maintaining the confidentiality of your login
          credentials and all activities performed under your account.
        </Text>

        <Text style={styles.heading}>4. Fees & Payments</Text>
        <Text style={styles.paragraph}>
          Some features may require a paid subscription. All fees are displayed
          before purchase. Payments are non-refundable unless required by law.
        </Text>

        <Text style={styles.heading}>5. Data We Collect</Text>
        <Text style={styles.paragraph}>
          We collect business details, product data, sales records, and customer
          information only if you choose to store it. Payment credentials such
          as PINs or card numbers are never stored.
        </Text>

        <Text style={styles.heading}>6. Data Ownership</Text>
        <Text style={styles.paragraph}>
          You own all business data entered into the application. We do not sell
          or misuse your data.
        </Text>

        <Text style={styles.heading}>7. Data Usage</Text>
        <Text style={styles.paragraph}>
          Data is used to operate the service, process transactions, synchronize
          devices, improve performance, and comply with legal requirements.
        </Text>

        <Text style={styles.heading}>8. Data Sharing</Text>
        <Text style={styles.paragraph}>
          Limited data may be shared with payment providers, hosting services,
          or authorities when required by law. We do not share data for
          advertising.
        </Text>

        <Text style={styles.heading}>9. Security</Text>
        <Text style={styles.paragraph}>
          We use reasonable security measures such as encrypted connections and
          secure servers. However, no system is completely secure.
        </Text>

        <Text style={styles.heading}>10. Prohibited Use</Text>
        <Text style={styles.paragraph}>
          You may not misuse the application, attempt to hack or disrupt
          services, or use it for illegal activities.
        </Text>

        <Text style={styles.heading}>11. Suspension & Termination</Text>
        <Text style={styles.paragraph}>
          We reserve the right to suspend or terminate accounts that violate
          these terms or fail to meet payment obligations.
        </Text>

        <Text style={styles.heading}>12. Limitation of Liability</Text>
        <Text style={styles.paragraph}>
          The application is provided “as is”. We are not liable for business
          losses, profit loss, tax penalties, or data loss.
        </Text>

        <Text style={styles.heading}>13. Governing Law</Text>
        <Text style={styles.paragraph}>
          These terms are governed by the laws of the Republic of Kenya.
        </Text>

        <Text style={styles.heading}>14. Contact</Text>
        <Text style={styles.paragraph}>
          For questions or concerns, contact us at:
          {"\n"}Email: support@yourapp.com
        </Text>

        <Text style={styles.footer}>Last Updated: [Date]</Text>
      </ScrollView>
      <Pressable
        onPress={props.press}
        style={{
          backgroundColor: "#262ea0ff",
          alignItems: "center",
          justifyContent: "center",
          padding: 10,
        }}
      >
        <Text style={{ color: "#fafafa" }}>Agree</Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 16,
  },
  heading: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 6,
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 20,
    color: "#333",
  },
  footer: {
    marginTop: 30,
    fontSize: 12,
    color: "#888",
    textAlign: "center",
  },
});
