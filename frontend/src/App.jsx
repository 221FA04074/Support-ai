import { useState } from "react";
import "./App.css";

function App() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();

    setMessages((prev) => [
      ...prev,
      {
        type: "user",
        text: userMessage,
      },
    ]);

    setInput("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
        }),
      });

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          type: "assistant",
          data,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          type: "assistant",
          data: {
            answer:
              "Unable to connect to the support server. Please try again.",
            escalated: true,
            reason: "The backend server is not available.",
            sources: [],
          },
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  const useQuestion = (question) => {
    setInput(question);
  };

  return (
    <div className="app">

      {/* Sidebar */}

      <aside className="sidebar">

        <div className="logo">
          SupportAI
        </div>

        <p className="sidebar-subtitle">
          Customer Support
        </p>

        <nav>
          <button className="nav-link active">
            Support Assistant
          </button>

          <button className="nav-link">
            Knowledge Base
          </button>

          <button className="nav-link">
            Escalations
          </button>

          <button className="nav-link">
            Settings
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="status-line">
            <span className="status-indicator"></span>
            System operational
          </div>

          <p>SupportAI v1.0</p>
        </div>

      </aside>


      {/* Main content */}

      <div className="main-content">

        <header className="topbar">

          <div>
            <p className="breadcrumb">
              Workspace / Support Assistant
            </p>

            <h1>Customer Support</h1>
          </div>

          <div className="topbar-user">
            <span className="online-status"></span>
            AI Employee Online
          </div>

        </header>


        <main className="page-content">

          {/* Summary cards */}

          <section className="summary-grid">

            <div className="summary-card">
              <p>AI Status</p>
              <h3>Operational</h3>
              <span className="green-text">
                All services running
              </span>
            </div>

            <div className="summary-card">
              <p>Knowledge Base</p>
              <h3>9 Articles</h3>
              <span>
                Support information available
              </span>
            </div>

            <div className="summary-card">
              <p>Categories</p>
              <h3>3</h3>
              <span>
                Billing, Technical, Account
              </span>
            </div>

            <div className="summary-card">
              <p>Escalation</p>
              <h3>Enabled</h3>
              <span>
                Human review for uncertain requests
              </span>
            </div>

          </section>


          <div className="content-grid">

            {/* Chat */}

            <section className="chat-card">

              <div className="chat-header">

                <div>
                  <h2>Support Assistant</h2>
                  <p>
                    Tier-1 customer support assistant
                  </p>
                </div>

                <span className="grounded-label">
                  Knowledge based
                </span>

              </div>


              <div className="chat-area">

                {messages.length === 0 && (

                  <div className="welcome">

                    <h2>
                      How can we help?
                    </h2>

                    <p>
                      Ask a question about billing,
                      technical issues, or account access.
                    </p>


                    <div className="question-heading">
                      Example questions
                    </div>


                    <div className="question-list">

                      <button
                        onClick={() =>
                          useQuestion(
                            "How can I download my invoice?"
                          )
                        }
                      >
                        <strong>
                          Billing
                        </strong>

                        <span>
                          How can I download my invoice?
                        </span>
                      </button>


                      <button
                        onClick={() =>
                          useQuestion(
                            "The application is not loading"
                          )
                        }
                      >
                        <strong>
                          Technical
                        </strong>

                        <span>
                          The application is not loading
                        </span>
                      </button>


                      <button
                        onClick={() =>
                          useQuestion(
                            "I cannot login to my account"
                          )
                        }
                      >
                        <strong>
                          Account
                        </strong>

                        <span>
                          I cannot login to my account
                        </span>
                      </button>

                    </div>

                  </div>

                )}


                {messages.map((message, index) => (

                  <div
                    className={`message ${
                      message.type === "user"
                        ? "user-message-row"
                        : "assistant-message-row"
                    }`}
                    key={index}
                  >

                    {message.type === "user" ? (

                      <div className="user-message">
                        {message.text}
                      </div>

                    ) : (

                      <div className="assistant-response">

                        <p className="answer">
                          {message.data.answer}
                        </p>


                        {message.data.category && (

                          <div className="response-details">

                            <div>
                              <label>
                                Category
                              </label>

                              <strong>
                                {message.data.category}
                              </strong>
                            </div>


                            <div>
                              <label>
                                Confidence
                              </label>

                              <strong>
                                {Math.round(
                                  message.data.confidence * 100
                                )}
                                %
                              </strong>
                            </div>

                          </div>

                        )}


                        {message.data.escalated && (

                          <div className="escalation">

                            <h4>
                              Human review required
                            </h4>

                            <p>
                              {message.data.reason}
                            </p>

                            <span>
                              Escalation created
                            </span>

                          </div>

                        )}


                        {message.data.sources &&
                          message.data.sources.length > 0 && (

                          <div className="sources">

                            <h4>
                              Knowledge sources
                            </h4>

                            {message.data.sources.map(
                              (source) => (

                                <div
                                  className="source"
                                  key={source.id}
                                >

                                  <strong>
                                    {source.id}
                                  </strong>

                                  <span>
                                    {source.question}
                                  </span>

                                </div>

                              )
                            )}

                          </div>

                        )}

                      </div>

                    )}

                  </div>

                ))}


                {loading && (

                  <div className="loading-message">
                    Searching the knowledge base...
                  </div>

                )}

              </div>


              {/* Input */}

              <div className="input-section">

                <div className="input-box">

                  <textarea
                    value={input}
                    onChange={(event) =>
                      setInput(event.target.value)
                    }
                    onKeyDown={handleKeyDown}
                    placeholder="Type your support question..."
                    rows="1"
                  />

                  <button
                    onClick={sendMessage}
                    disabled={
                      loading || !input.trim()
                    }
                  >
                    Send
                  </button>

                </div>

                <p>
                  Responses are based on the configured
                  support knowledge base.
                </p>

              </div>

            </section>


            {/* Right side */}

            <aside className="right-column">

              <div className="panel">

                <h3>
                  How the assistant works
                </h3>

                <div className="process">

                  <div>
                    <strong>1</strong>
                    <section>
                      <b>Classify</b>
                      <span>
                        Identify the request category
                      </span>
                    </section>
                  </div>

                  <div>
                    <strong>2</strong>
                    <section>
                      <b>Retrieve</b>
                      <span>
                        Search the support knowledge base
                      </span>
                    </section>
                  </div>

                  <div>
                    <strong>3</strong>
                    <section>
                      <b>Answer</b>
                      <span>
                        Return information from verified sources
                      </span>
                    </section>
                  </div>

                  <div>
                    <strong>4</strong>
                    <section>
                      <b>Escalate</b>
                      <span>
                        Send uncertain requests to a human
                      </span>
                    </section>
                  </div>

                </div>

              </div>


              <div className="panel">

                <h3>
                  Supported categories
                </h3>

                <div className="category">

                  <div>
                    <strong>Billing</strong>
                    <span>
                      Payments, invoices and subscriptions
                    </span>
                  </div>

                  <div>
                    <strong>Technical</strong>
                    <span>
                      Application and API issues
                    </span>
                  </div>

                  <div>
                    <strong>Account</strong>
                    <span>
                      Login, password and account access
                    </span>
                  </div>

                </div>

              </div>


              <div className="notice">

                <h3>
                  Response policy
                </h3>

                <p>
                  The assistant does not guess when it
                  cannot find enough information. Requests
                  outside the supported knowledge base are
                  sent for human review.
                </p>

              </div>

            </aside>

          </div>

        </main>

      </div>

    </div>
  );
}

export default App;