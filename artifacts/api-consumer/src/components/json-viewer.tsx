export function JsonViewer({ data }: { data: string | any }) {
  let content = "";
  if (typeof data === "string") {
    try {
      content = JSON.stringify(JSON.parse(data), null, 2);
    } catch (e) {
      content = data;
    }
  } else {
    content = JSON.stringify(data, null, 2);
  }

  // A very simple syntax highlighter regex approach
  const syntaxHighlight = (json: string) => {
    json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, function (match) {
      let cls = 'text-blue-400'; // number
      if (/^"/.test(match)) {
        if (/:$/.test(match)) {
          cls = 'text-gray-300'; // key
        } else {
          cls = 'text-green-400'; // string
        }
      } else if (/true|false/.test(match)) {
        cls = 'text-amber-400'; // boolean
      } else if (/null/.test(match)) {
        cls = 'text-gray-500 italic'; // null
      }
      return '<span class="' + cls + '">' + match + '</span>';
    });
  };

  return (
    <pre 
      className="bg-zinc-950 p-4 rounded-lg overflow-x-auto text-xs font-mono border border-zinc-800"
      dangerouslySetInnerHTML={{ __html: syntaxHighlight(content) || "{}" }}
    />
  );
}
