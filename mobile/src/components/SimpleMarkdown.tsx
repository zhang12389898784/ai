import React, { Fragment, useMemo } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

type MarkdownBlock =
  | { type: 'heading'; level: 1 | 2 | 3; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'quote'; text: string }
  | { type: 'code'; language: string; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'hr' };

interface SimpleMarkdownProps {
  content: string;
}

const headingPattern = /^(#{1,3})\s+(.*)$/;
const unorderedListPattern = /^\s*[-*]\s+(.*)$/;
const orderedListPattern = /^\s*\d+\.\s+(.*)$/;
const quotePattern = /^\s*>\s?(.*)$/;
const hrPattern = /^\s{0,3}([-*_])(\s*\1){2,}\s*$/;

function isSpecialBlockStart(line: string): boolean {
  return (
    line.startsWith('```') ||
    headingPattern.test(line) ||
    unorderedListPattern.test(line) ||
    orderedListPattern.test(line) ||
    quotePattern.test(line) ||
    hrPattern.test(line)
  );
}

function parseMarkdown(content: string): MarkdownBlock[] {
  const normalized = content.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const blocks: MarkdownBlock[] = [];

  for (let i = 0; i < lines.length; ) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (line.startsWith('```')) {
      const language = line.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].startsWith('```')) {
        i += 1;
      }
      blocks.push({
        type: 'code',
        language,
        text: codeLines.join('\n'),
      });
      continue;
    }

    if (hrPattern.test(line)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    const headingMatch = line.match(headingPattern);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3;
      blocks.push({
        type: 'heading',
        level,
        text: headingMatch[2].trim(),
      });
      i += 1;
      continue;
    }

    if (quotePattern.test(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length) {
        const match = lines[i].match(quotePattern);
        if (!match) break;
        quoteLines.push(match[1]);
        i += 1;
      }
      blocks.push({
        type: 'quote',
        text: quoteLines.join('\n').trim(),
      });
      continue;
    }

    if (unorderedListPattern.test(line)) {
      const items: string[] = [];
      while (i < lines.length) {
        const match = lines[i].match(unorderedListPattern);
        if (!match) break;
        items.push(match[1].trim());
        i += 1;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    if (orderedListPattern.test(line)) {
      const items: string[] = [];
      while (i < lines.length) {
        const match = lines[i].match(orderedListPattern);
        if (!match) break;
        items.push(match[1].trim());
        i += 1;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    const paragraphLines = [trimmed];
    i += 1;
    while (i < lines.length) {
      const nextLine = lines[i];
      if (!nextLine.trim()) {
        i += 1;
        break;
      }
      if (isSpecialBlockStart(nextLine)) {
        break;
      }
      paragraphLines.push(nextLine.trim());
      i += 1;
    }
    blocks.push({
      type: 'paragraph',
      text: paragraphLines.join('\n'),
    });
  }

  return blocks;
}

function renderInline(text: string, keyPrefix: string) {
  const nodes: React.ReactNode[] = [];
  const tokenPattern = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenPattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <Fragment key={`${keyPrefix}-text-${lastIndex}`}>
          {text.slice(lastIndex, match.index)}
        </Fragment>
      );
    }

    if (match[1]) {
      nodes.push(
        <Text key={`${keyPrefix}-code-${match.index}`} style={styles.inlineCode}>
          {match[1]}
        </Text>
      );
    } else if (match[2]) {
      nodes.push(
        <Text key={`${keyPrefix}-bold-${match.index}`} style={styles.bold}>
          {match[2]}
        </Text>
      );
    } else if (match[3] && match[4]) {
      nodes.push(
        <Text
          key={`${keyPrefix}-link-${match.index}`}
          style={styles.link}
          onPress={() => void Linking.openURL(match![4])}
        >
          {match[3]}
        </Text>
      );
    }

    lastIndex = tokenPattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(
      <Fragment key={`${keyPrefix}-tail-${lastIndex}`}>
        {text.slice(lastIndex)}
      </Fragment>
    );
  }

  return nodes;
}

export default function SimpleMarkdown({ content }: SimpleMarkdownProps) {
  const blocks = useMemo(() => parseMarkdown(content), [content]);

  return (
    <View style={styles.container}>
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          const headingStyle =
            block.level === 1
              ? styles.h1
              : block.level === 2
                ? styles.h2
                : styles.h3;
          return (
            <Text key={`heading-${index}`} style={headingStyle}>
              {renderInline(block.text, `heading-${index}`)}
            </Text>
          );
        }

        if (block.type === 'paragraph') {
          return (
            <Text key={`paragraph-${index}`} style={styles.paragraph}>
              {renderInline(block.text, `paragraph-${index}`)}
            </Text>
          );
        }

        if (block.type === 'quote') {
          return (
            <View key={`quote-${index}`} style={styles.quoteBox}>
              <Text style={styles.quoteText}>
                {renderInline(block.text, `quote-${index}`)}
              </Text>
            </View>
          );
        }

        if (block.type === 'code') {
          return (
            <View key={`code-${index}`} style={styles.codeBlock}>
              {block.language ? <Text style={styles.codeLanguage}>{block.language}</Text> : null}
              <Text style={styles.codeText}>{block.text}</Text>
            </View>
          );
        }

        if (block.type === 'ul' || block.type === 'ol') {
          return (
            <View key={`list-${index}`} style={styles.list}>
              {block.items.map((item, itemIndex) => (
                <View key={`list-item-${index}-${itemIndex}`} style={styles.listRow}>
                  <Text style={styles.listMarker}>
                    {block.type === 'ul' ? '\u2022' : `${itemIndex + 1}.`}
                  </Text>
                  <Text style={styles.listText}>
                    {renderInline(item, `list-${index}-${itemIndex}`)}
                  </Text>
                </View>
              ))}
            </View>
          );
        }

        return <View key={`hr-${index}`} style={styles.hr} />;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 0,
  },
  paragraph: {
    color: '#374151',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 12,
  },
  h1: {
    color: '#111827',
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '700',
    marginBottom: 12,
  },
  h2: {
    color: '#111827',
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '700',
    marginBottom: 10,
  },
  h3: {
    color: '#111827',
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '700',
    marginBottom: 8,
  },
  quoteBox: {
    borderLeftWidth: 4,
    borderLeftColor: '#93c5fd',
    backgroundColor: '#eff6ff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  quoteText: {
    color: '#1f2937',
    fontSize: 15,
    lineHeight: 23,
  },
  codeBlock: {
    backgroundColor: '#111827',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  codeLanguage: {
    color: '#93c5fd',
    fontSize: 12,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  codeText: {
    color: '#f9fafb',
    fontSize: 14,
    lineHeight: 22,
    fontFamily: 'monospace',
  },
  inlineCode: {
    backgroundColor: '#eef2f7',
    color: '#0f172a',
    borderRadius: 6,
    fontSize: 14,
    paddingHorizontal: 6,
  },
  bold: {
    fontWeight: '700',
    color: '#111827',
  },
  link: {
    color: '#2563eb',
    textDecorationLine: 'underline',
  },
  list: {
    marginBottom: 12,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  listMarker: {
    width: 22,
    color: '#374151',
    fontSize: 16,
    lineHeight: 24,
  },
  listText: {
    flex: 1,
    color: '#374151',
    fontSize: 16,
    lineHeight: 24,
  },
  hr: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginBottom: 12,
  },
});
