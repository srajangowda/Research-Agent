import {StateGraph, END} from "@langchain/langgraph"
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import dotenv from "dotenv"

dotenv.config()

const model=new ChatGoogleGenerativeAI({
    model:"gemini-2.5-flash"
})

const graphState={
    topic:"",
    research:"",
    summary:""
}

//Research Node

async function ResearchNode(state){
    const responce=await model.invoke(
        `Reserach about ${state.topic}`
    );

    return {
        ...state,
        research:responce.content,
    };
}

//Summary Node

async function summaryNode(state){
    const responce =await model.invoke(
        `Summarize this:${state.research}`
    )

    return {
        ...state,
        summary:responce.content,
    }
}

//Build Graphs
const workflow=new StateGraph({
    channels:{
        topic:null,
        research:null,
        summary:null,
    },
})


//Add Nodes
workflow.addNode("research_node",ResearchNode);
workflow.addNode("summary_node",summaryNode);

//Connect Nodes
workflow.setEntryPoint("research_node")
workflow.addEdge("research_node","summary_node")
workflow.addEdge("summary_node",END)

const app=workflow.compile();


//Run Workflow
const result=await app.invoke(
    {
        topic:"AI Agents"
    }
)

console.log(result.summary);
