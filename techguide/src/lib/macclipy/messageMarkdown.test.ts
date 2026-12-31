import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  messageNodes,
  messageLinks,
  monthlyMessageBody,
  plainMessage,
  webLink,
} from './messageMarkdown.ts';

void test('見出し、強調、コード、引用、リストを構文として保持する', () => {
  const result = messageNodes(
    '## 見出し\n\n**太字**と*斜体*、`code`\n\n- 一つ\n- 二つ\n\n1. 順番\n\n> 引用\n\n```\n**literal**\n```',
  );
  assert.deepEqual(
    result.map((n) => n.type),
    ['heading', 'paragraph', 'list', 'list', 'quote', 'codeblock'],
  );
  assert.equal(result[0].depth, 3);
  assert.deepEqual(
    result[1].children?.map((n) => n.type),
    ['strong', 'text', 'em', 'text', 'code'],
  );
  assert.equal(result[3].start, 1);
  assert.equal(result[5].text, '**literal**');
});

void test('裸のURLと名前付きリンクをコピー対象にし、Web以外は有効にしない', () => {
  const result = messageNodes(
    'MailMaga：https://app.mailmaga.net/\n[同じ](https://app.mailmaga.net/) [危険](javascript:alert%281%29) [local](file:///tmp/test)',
  );
  assert.deepEqual(messageLinks(result), ['https://app.mailmaga.net/']);
  for (const value of [
    'javascript:alert(1)',
    'data:text/html,x',
    'file:///tmp/x',
    'mailto:x@example.com',
    '//example.com',
  ])
    assert.equal(webLink(value), undefined);
});

void test('HTMLはテキスト、画像は代替文字として扱い、外部リソースにしない', () => {
  const result = messageNodes(
    '<script>alert(1)</script>\n\n![代替](https://example.com/tracker.png)',
  );
  assert.deepEqual(result[0], { type: 'text', text: '<script>alert(1)</script>' });
  assert.deepEqual(result[1].children, [{ type: 'text', text: '代替' }]);
  assert.deepEqual(messageLinks(result), []);
});

void test('旧版には装飾なしの本文、新版には識別子付きMarkdownを返す', () => {
  const message =
    '## お知らせ\n\n**新機能**を追加しました。\n[MailMaga](https://app.mailmaga.net/)';
  const old = monthlyMessageBody(message, false);
  assert.equal(
    old.message,
    'お知らせ\n\n新機能を追加しました。\nMailMaga (https://app.mailmaga.net/)',
  );
  assert.equal(old.messageFormat, undefined);
  assert.deepEqual(monthlyMessageBody(message, true), { message, messageFormat: 'markdown' });
});

void test('既存の日本語とURL、段落内の改行を保つ', () => {
  const message =
    'あけましておめでとうございます。\nいつもありがとうございます。\n\nMailMaga：https://app.mailmaga.net/';
  assert.equal(plainMessage(message), message);
});
