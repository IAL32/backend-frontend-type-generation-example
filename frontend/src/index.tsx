import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { QueryClient, useQueryClient } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { useState } from "react";
import ReactDOM from "react-dom/client";
import {
	getListPersonsQueryKey,
	useCreatePerson,
	useGetPerson,
	useListPersons,
} from "./api/endpoints/default/default";
import { CreatePersonBody } from "./api/endpoints/default/default.zod";

const queryClient = new QueryClient();

const persister = createAsyncStoragePersister({
	storage: window.localStorage,
});

function Persons({
	setPersonId,
}: {
	setPersonId: React.Dispatch<React.SetStateAction<number>>;
}) {
	const { status, data, error, isFetching } = useListPersons({}, queryClient);

	if (status === "pending") {
		return <div>Loading...</div>;
	}

	if (status === "error") {
		return <div>Error: {`${error}`}</div>;
	}

	if (isFetching) {
		return <div>Background refreshing...</div>;
	}

	return (
		<div>
			<h1>People</h1>
			<div>
				<div>
					{data.data.items.map((person) => (
						<p key={person.id}>
							<button type="button" onClick={() => setPersonId(person.id)}>
								{person.name}
							</button>
						</p>
					))}
				</div>
			</div>
		</div>
	);
}

function Person({
	personId,
	setPersonId,
}: {
	personId: number;
	setPersonId: React.Dispatch<React.SetStateAction<number>>;
}) {
	const { status, data, error } = useGetPerson(personId);

	if (status === "pending") {
		return <div>Loading...</div>;
	}

	if (status === "error" || data.status !== 200) {
		return <div>Error: {`${error}`}</div>;
	}

	console.log("getting data for person", data.data);

	return (
		<div>
			<div>
				<button type="button" onClick={() => setPersonId(-1)}>
					Back
				</button>
			</div>
			<h1>Name: {data.data.name} </h1>
			<div>
				<p>Age: {data.data.age} </p>
			</div>
		</div>
	);
}

function CreatePersonForm() {
	const { mutateAsync: createPerson, isPending } = useCreatePerson();
	const [error, setError] = useState<string | null>(null);
	const queryClient = useQueryClient();

	if (isPending) {
		return <div>Creating...</div>;
	}

	if (error) {
		return <div>Error: {`${error}`}</div>;
	}

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				const formData = new FormData(e.currentTarget);
				const name = formData.get("name") as string;
				const age = Number(formData.get("age"));

				// use zod to validate the input
				const validationResult = CreatePersonBody.safeParse({ name, age });
				if (!validationResult.success) {
					console.error(validationResult.error);
					setError(validationResult.error.message);
					return;
				}

				createPerson({ data: validationResult.data }).then(() => {
					queryClient.invalidateQueries({
						queryKey: getListPersonsQueryKey(),
					});
				});
			}}
		>
			<input type="text" name="name" placeholder="Name" />
			<input type="number" name="age" placeholder="Age" />
			<button type="submit" disabled={isPending}>
				{isPending ? "Creating..." : "Create Person"}
			</button>
		</form>
	);
}

function App() {
	const [personId, setPersonId] = useState(-1);

	return (
		<PersistQueryClientProvider
			client={queryClient}
			persistOptions={{ persister }}
		>
			{personId > -1 ? (
				<Person personId={personId} setPersonId={setPersonId} />
			) : (
				<>
					<Persons setPersonId={setPersonId} />
					<CreatePersonForm />
				</>
			)}
			<ReactQueryDevtools initialIsOpen />
		</PersistQueryClientProvider>
	);
}

const rootElement = document.getElementById("root") as HTMLElement;
ReactDOM.createRoot(rootElement).render(<App />);
