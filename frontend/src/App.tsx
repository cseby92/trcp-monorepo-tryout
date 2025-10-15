import { useState } from "react";
import { trpc } from "./trpc";

export default function App() {
    const [selected, setSelected] = useState<number | "">("");
    const [name, setName] = useState("");
    const [age, setAge] = useState<number | "">("");

    const userIdsQuery = trpc.getUserIds.useQuery();

    const userQuery = trpc.findUserById.useQuery(Number(selected), {
        enabled: selected !== "",
        retry: 0
    });

    const handleAddUser = () => {
        if (name && age !== "") {
            addUserMutation.mutate({ name, age: Number(age) });
        }
    };

    const addUserMutation = trpc.addUser.useMutation({
        onSuccess: () => {
            //update inputs
            userIdsQuery.refetch();
            setName("");
            setAge("");
        },
    });



    if (userIdsQuery.isLoading) return <p>Loading IDs...</p>;
    if (userIdsQuery.error) return <p>Error loading IDs: {userIdsQuery.error.message}</p>;


    return (
        <div style={{ fontFamily: "sans-serif", textAlign: "center", marginTop: 50 }}>
            <h1>Choose a user ID:</h1>

            <select
                value={selected}
                onChange={(e) => setSelected(e.target.value === "" ? "" : Number(e.target.value))}
            >
                <option value="">-- choose --</option>
                {userIdsQuery.data?.map((id) => (
                    <option key={id} value={id}>
                        {id}
                    </option>
                ))}
            </select>

            <div style={{ marginTop: 20 }}>
                {userQuery.isLoading && <p>Loading user...</p>}
                {userQuery.error && <p>Error: {userQuery.error.message}</p>}
                {userQuery.data && (
                    <div>
                        <strong>{userQuery.data.name}</strong> — {userQuery.data.age} years old
                    </div>
                )}
            </div>

            <hr style={{ margin: "20px 0" }} />

            <h2>Add new user</h2>
            <input
                type="text"
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ marginRight: 10 }}
            />
            <input
                type="number"
                placeholder="Age"
                value={age}
                onChange={(e) => setAge(parseInt(e.target.value))}
                style={{ marginRight: 10 }}
            />
            <button onClick={handleAddUser} disabled={addUserMutation.isLoading}>
                {addUserMutation.isLoading ? "Adding..." : "Add User"}
            </button>
        </div>
    );
}