import { Lexer, type Token, type Tokens } from 'marked';

export type MessageNode = {
  type:
    | 'text'
    | 'paragraph'
    | 'heading'
    | 'strong'
    | 'em'
    | 'code'
    | 'codeblock'
    | 'quote'
    | 'list'
    | 'item'
    | 'link'
    | 'break'
    | 'rule';
  text?: string;
  children?: MessageNode[];
  href?: string;
  depth?: number;
  start?: number;
};

export function webLink(value: string): string | undefined {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

// HTML文字列を生成せず、表示する構文だけを許可する。画像の取得も行わない。
function nodes(tokens: Token[]): MessageNode[] {
  return tokens.flatMap((token): MessageNode[] => {
    switch (token.type) {
      case 'space':
        return [];
      case 'heading': {
        const t = token as Tokens.Heading;
        return [{ type: 'heading', depth: Math.min(6, t.depth + 1), children: nodes(t.tokens) }];
      }
      case 'paragraph':
        return [{ type: 'paragraph', children: nodes((token as Tokens.Paragraph).tokens) }];
      case 'text': {
        const t = token as Tokens.Text;
        return t.tokens ? nodes(t.tokens) : [{ type: 'text', text: t.text }];
      }
      case 'escape':
        return [{ type: 'text', text: (token as Tokens.Escape).text }];
      case 'strong':
        return [{ type: 'strong', children: nodes((token as Tokens.Strong).tokens) }];
      case 'em':
        return [{ type: 'em', children: nodes((token as Tokens.Em).tokens) }];
      case 'codespan':
        return [{ type: 'code', text: (token as Tokens.Codespan).text }];
      case 'code':
        return [{ type: 'codeblock', text: (token as Tokens.Code).text }];
      case 'blockquote':
        return [{ type: 'quote', children: nodes((token as Tokens.Blockquote).tokens) }];
      case 'list': {
        const t = token as Tokens.List;
        return [
          {
            type: 'list',
            start: t.ordered ? Number(t.start) : undefined,
            children: t.items.map((item) => ({ type: 'item', children: nodes(item.tokens) })),
          },
        ];
      }
      case 'link': {
        const t = token as Tokens.Link;
        return [{ type: 'link', href: webLink(t.href), children: nodes(t.tokens) }];
      }
      case 'image':
        return [{ type: 'text', text: (token as Tokens.Image).text }];
      case 'br':
        return [{ type: 'break' }];
      case 'hr':
        return [{ type: 'rule' }];
      default:
        return [{ type: 'text', text: token.raw }];
    }
  });
}

export function messageNodes(message: string): MessageNode[] {
  return nodes(Lexer.lex(message, { gfm: true, breaks: true }));
}

function plain(nodes: MessageNode[]): string {
  return nodes
    .map((node) => {
      const text = node.text ?? plain(node.children ?? []);
      if (node.type === 'link' && node.href && text !== node.href) return `${text} (${node.href})`;
      if (['paragraph', 'heading', 'codeblock', 'quote', 'list'].includes(node.type))
        return `${text}\n\n`;
      if (node.type === 'item') return `・${text.trim()}\n`;
      if (node.type === 'break' || node.type === 'rule') return '\n';
      return text;
    })
    .join('');
}

export function plainMessage(message: string): string {
  return plain(messageNodes(message)).trim().slice(0, 6000);
}

export function messageLinks(nodes: MessageNode[]): string[] {
  return [
    ...new Set(
      nodes.flatMap((node) => [
        ...(node.href ? [node.href] : []),
        ...messageLinks(node.children ?? []),
      ]),
    ),
  ];
}

export function monthlyMessageBody(
  message: string,
  markdown: boolean,
): { message: string; messageFormat?: 'markdown' } {
  return markdown ? { message, messageFormat: 'markdown' } : { message: plainMessage(message) };
}
