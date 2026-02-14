import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 32,
    fontSize: 12,
    fontFamily: "Helvetica",
    lineHeight: 1.5,
  },
  name: { fontSize: 16, fontWeight: "bold" },
  paragraph: { marginTop: 12 },
});

export default function CoverLetterPdf({
  resume,
  cover,
}: {
  resume: any;
  cover: any;
}) {
  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        <Text style={styles.name}>{resume?.basics?.fullName || ""}</Text>
        <Text>
          {resume?.basics?.email || ""} •{" "}
          {resume?.basics?.phone || ""}
        </Text>

        <View style={{ marginTop: 20 }}>
          {Array.isArray(cover?.paragraphs)
            ? cover.paragraphs.map((p: string, i: number) => (
                <Text key={i} style={styles.paragraph}>
                  {p}
                </Text>
              ))
            : null}
        </View>

        <Text style={{ marginTop: 20 }}>
          {cover?.closing || ""}
        </Text>
      </Page>
    </Document>
  );
}
