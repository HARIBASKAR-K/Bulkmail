import { useState } from "react";
import axios from "axios";

export default function App() {
  const [message, setMessage] = useState("");
  const [file, setFile] = useState(null);
  const [total, setTotal] = useState(0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-300 text-white">
      <div className="bg-blue-900 text-center py-4 text-3xl font-bold">
        Bulkmail
      </div>

      <div className="bg-blue-700 text-center py-2">
        We can help your business with sending multiple emails at once
      </div>

      <div className="bg-blue-600 text-center py-2">
        Enter the message content, upload your XLSX file, and send.
      </div>

      <div className="flex justify-center mt-10">
        <textarea
          placeholder="Enter your email here...."
          className="w-[700px] h-[250px] p-4 rounded-xl text-black resize-none"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>

      <div className="flex flex-col items-center mt-8 space-y-4">
        <label className="border-2 border-dashed border-white px-6 py-2 rounded-lg cursor-pointer hover:bg-white hover:text-blue-900 transition">
          Upload File
          <input
            type="file"
            hidden
            onChange={(e) => {
              setFile(e.target.files[0]);
              setTotal(20); // demo count
            }}
          />
        </label>

        <p>Total Email Selected: {total}</p>

        <button
          onClick={async () => {
            if (!file || !message)
              return alert("Upload Excel & write message!");

            const formData = new FormData();
            formData.append("file", file);
            formData.append("message", message);

            const res = await axios.post(
              "http://localhost:5000/sendbulkfile",
              formData
            );

            if (res.data.success) {
              alert(
                "Emails Sent Successfully to " + res.data.count + " people!"
              );
            } else {
              alert("Sending Failed");
            }
          }}
          className="bg-blue-800 px-10 py-2 rounded-lg hover:bg-blue-900"
        >
          Send
        </button>
      </div>
    </div>
  );
}
