import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 32,
    fontSize: 11,
    fontFamily: "Helvetica",
    lineHeight: 1.4,
  },
  name: { fontSize: 18, fontWeight: "bold" },
  section: { marginTop: 14 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 6,
    textTransform: "uppercase",
  },
  bullet: { marginLeft: 10, marginTop: 3 },
});

export default function ResumePdf({ resume }: { resume: any }) {
  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        <Text style={styles.name}>{resume?.basics?.fullName || ""}</Text>
        <Text>
          {resume?.basics?.email || ""} •{" "}
          {resume?.basics?.phone || ""} •{" "}
          {resume?.basics?.location || ""}
        </Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Summary</Text>
          <Text>{resume?.summary || ""}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skills</Text>
          <Text>
            {Array.isArray(resume?.skills)
              ? resume.skills.join(" • ")
              : ""}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Experience</Text>
          {Array.isArray(resume?.experience)
            ? resume.experience.map((exp: any, i: number) => (
                <View key={i} style={{ marginBottom: 6 }}>
                  <Text>
                    {exp?.role || ""} - {exp?.company || ""}
                  </Text>
                  {Array.isArray(exp?.bullets)
                    ? exp.bullets.map((b: string, j: number) => (
                        <Text key={j} style={styles.bullet}>
                          • {b}
                        </Text>
                      ))
                    : null}
                </View>
              ))
            : null}
        </View>
      </Page>
    </Document>
  );
}
